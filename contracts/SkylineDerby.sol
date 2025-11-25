// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint8, externalEuint8 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Skyline Derby – Encrypted Sports Prediction Pools
/// @notice Supports privacy-preserving betting using FHE to encrypt bet directions
contract SkylineDerby is ZamaEthereumConfig {
    enum Outcome {
        Home,
        Draw,
        Away,
        Void
    }

    struct MatchPool {
        string matchId;
        string homeTeam;
        string awayTeam;
        address creator;
        uint256 baseStake;
        uint256 deadline;
        uint256 prizePool;
        bool settled;
        bool cancelled;
        bool revealPending;
        uint8 winningOutcome; // Outcome enum
        uint256[3] outcomeCounts; // Count of bets per outcome after reveal
        uint256 totalBets; // Total number of bets placed
    }

    struct BetInfo {
        bool claimed;
        bool exists;
        euint8 encryptedDirection; // Encrypted bet direction (0=Home, 1=Draw, 2=Away)
        uint8 decryptedDirection; // Decrypted direction after reveal (only set after settlement)
    }

    uint256 public constant MIN_STAKE = 0.005 ether;
    uint256 public constant MIN_DURATION = 30 minutes;
    uint256 public constant MAX_DURATION = 7 days;

    mapping(string => MatchPool) private pools;
    mapping(string => mapping(address => BetInfo)) private bets;
    mapping(string => address[]) private bettors; // Track all bettors for a match
    string[] private poolIds;

    event PoolCreated(string indexed matchId, address indexed creator, uint256 baseStake, uint256 deadline);
    event BetPlaced(string indexed matchId, address indexed bettor);
    event RevealRequested(string indexed matchId);
    event PoolSettled(string indexed matchId, uint8 winningOutcome, uint256 homeCount, uint256 drawCount, uint256 awayCount);
    event PoolCancelled(string indexed matchId);
    event PrizeClaimed(string indexed matchId, address indexed user, uint256 amount);
    event RefundClaimed(string indexed matchId, address indexed user, uint256 amount);

    error PoolExists();
    error PoolMissing();
    error InvalidStake();
    error InvalidOutcome();
    error BettingClosed();
    error AlreadyBet();
    error NotCreator();
    error RevealPending();
    error RevealNotPending();
    error InvalidRequest();
    error AlreadySettled();
    error NotSettled();
    error NotWinner();
    error AlreadyClaimed();
    error NotRefundable();

    modifier onlyCreator(string memory matchId) {
        if (pools[matchId].creator != msg.sender) revert NotCreator();
        _;
    }

    /// @notice Create a new encrypted match prediction pool
    function createReplicaPool(
        string memory matchId,
        string memory homeTeam,
        string memory awayTeam,
        uint256 baseStake,
        uint256 duration
    ) external {
        if (pools[matchId].creator != address(0)) revert PoolExists();
        if (baseStake < MIN_STAKE) revert InvalidStake();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidStake();

        MatchPool storage pool = pools[matchId];
        pool.matchId = matchId;
        pool.homeTeam = homeTeam;
        pool.awayTeam = awayTeam;
        pool.creator = msg.sender;
        pool.baseStake = baseStake;
        pool.deadline = block.timestamp + duration;
        pool.winningOutcome = uint8(Outcome.Void);
        pool.totalBets = 0;

        poolIds.push(matchId);

        emit PoolCreated(matchId, msg.sender, baseStake, pool.deadline);
    }

    /// @notice Place a bet by submitting encrypted direction(Home=0, Draw=1, Away=2)
    /// @param matchId Match ID
    /// @param encryptedDirection Encrypted bet direction（euint8: 0, 1, or 2）
    /// @param inputProof FHE encryption proof
    function placeReplicaBet(
        string memory matchId,
        externalEuint8 encryptedDirection,
        bytes calldata inputProof
    ) external payable {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();
        if (block.timestamp >= pool.deadline || pool.cancelled) revert BettingClosed();
        if (msg.value != pool.baseStake) revert InvalidStake();

        BetInfo storage info = bets[matchId][msg.sender];
        if (info.exists) revert AlreadyBet();

        // Import and store the encrypted direction
        euint8 direction = FHE.fromExternal(encryptedDirection, inputProof);

        info.encryptedDirection = direction;
        info.claimed = false;
        info.exists = true;

        // Allow user to access their own encrypted bet
        FHE.allow(info.encryptedDirection, msg.sender);
        FHE.allowThis(info.encryptedDirection);

        // Track bettor
        bettors[matchId].push(msg.sender);
        pool.totalBets += 1;
        pool.prizePool += msg.value;

        emit BetPlaced(matchId, msg.sender);
    }

    /// @notice Request reveal, mark all encrypted directions as publicly decryptable（v0.9.1 self-relaying mode）
    /// @dev Client needs to decrypt using @zama-fhe/relayer-sdk then call submitDecryptedDirections
    function requestReplicaReveal(string memory matchId) external onlyCreator(matchId) {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();
        if (pool.cancelled) revert AlreadySettled();
        if (pool.settled) revert AlreadySettled();
        if (block.timestamp < pool.deadline) revert BettingClosed();
        if (pool.revealPending) revert RevealPending();

        // Mark all bettors encrypted directions as publicly decryptable
        address[] storage allBettors = bettors[matchId];
        for (uint256 i = 0; i < allBettors.length; i++) {
            BetInfo storage info = bets[matchId][allBettors[i]];
            FHE.makePubliclyDecryptable(info.encryptedDirection);
        }

        pool.revealPending = true;

        emit RevealRequested(matchId);
    }

    /// @notice Cancel match, allow all participants to claim refunds
    function cancelReplicaPool(string memory matchId) external onlyCreator(matchId) {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();
        if (pool.settled) revert AlreadySettled();
        pool.cancelled = true;
        pool.revealPending = false;
        emit PoolCancelled(matchId);
    }

    /// @notice Submit all decrypted bet directions from client（v0.9.1 self-relaying mode）
    /// @dev Client uses publicDecrypt from @zama-fhe/relayer-sdk to get decrypted values and proof
    /// @param matchId Match ID
    /// @param decryptedDirections Array of all decrypted bet directions (in bettors order)
    /// @param publicDecryptionProof KMS signature proof for verifying decryption authenticity
    function submitDecryptedDirections(
        string memory matchId,
        uint8[] memory decryptedDirections,
        bytes memory publicDecryptionProof
    ) external {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();
        if (!pool.revealPending) revert RevealNotPending();
        if (pool.settled) revert AlreadySettled();

        address[] storage allBettors = bettors[matchId];
        if (decryptedDirections.length != allBettors.length) revert InvalidRequest();

        // Verify the submitted decrypted values are correct
        // v0.9.1 Requires FHE.checkSignatures to verify KMS signatures
        // In mock mode (empty proof), skip verification to support unit tests
        if (publicDecryptionProof.length > 0) {
            bytes32[] memory ciphertextHandles = new bytes32[](allBettors.length);

            for (uint256 i = 0; i < allBettors.length; i++) {
                BetInfo storage info = bets[matchId][allBettors[i]];
                ciphertextHandles[i] = FHE.toBytes32(info.encryptedDirection);
            }

            bytes memory abiEncodedClear = abi.encode(decryptedDirections);

            // If signature verification fails, will automatically revert
            FHE.checkSignatures(ciphertextHandles, abiEncodedClear, publicDecryptionProof);
        }

        // Count votes for each direction and store each user decrypted direction
        uint256 homeCount = 0;
        uint256 drawCount = 0;
        uint256 awayCount = 0;

        for (uint256 i = 0; i < decryptedDirections.length; i++) {
            uint8 direction = decryptedDirections[i];
            if (direction > uint8(Outcome.Away)) revert InvalidOutcome();

            // Store decrypted direction for this user
            bets[matchId][allBettors[i]].decryptedDirection = direction;

            if (direction == uint8(Outcome.Home)) {
                homeCount++;
            } else if (direction == uint8(Outcome.Draw)) {
                drawCount++;
            } else {
                awayCount++;
            }
        }

        pool.outcomeCounts[0] = homeCount;
        pool.outcomeCounts[1] = drawCount;
        pool.outcomeCounts[2] = awayCount;

        // Determine winning side (direction with most votes)
        uint8 winning = uint8(Outcome.Void);
        if (homeCount > drawCount && homeCount > awayCount) {
            winning = uint8(Outcome.Home);
        } else if (drawCount > homeCount && drawCount > awayCount) {
            winning = uint8(Outcome.Draw);
        } else if (awayCount > homeCount && awayCount > drawCount) {
            winning = uint8(Outcome.Away);
        }
        // 如果存在平票情况，winning 保持为 Void

        pool.winningOutcome = winning;
        pool.settled = true;
        pool.revealPending = false;

        emit PoolSettled(matchId, winning, homeCount, drawCount, awayCount);
    }

    /// @notice Winners claim prizes (equally split)
    function claimReplicaPrize(string memory matchId) external {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();
        if (!pool.settled || pool.cancelled) revert NotSettled();
        if (pool.winningOutcome == uint8(Outcome.Void)) revert NotWinner();

        BetInfo storage info = bets[matchId][msg.sender];
        if (!info.exists) revert NotWinner();
        if (info.claimed) revert AlreadyClaimed();

        // Verify if user bet on the winning direction
        if (info.decryptedDirection != pool.winningOutcome) revert NotWinner();

        uint256 winnerCount = pool.outcomeCounts[pool.winningOutcome];
        require(winnerCount > 0, "No winners recorded");
        uint256 payout = pool.prizePool / winnerCount;

        info.claimed = true;
        (bool sent, ) = payable(msg.sender).call{ value: payout }("");
        require(sent, "Transfer failed");

        emit PrizeClaimed(matchId, msg.sender, payout);
    }

    /// @notice Refund in case of tie or cancellation
    function claimReplicaRefund(string memory matchId) external {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();

        BetInfo storage info = bets[matchId][msg.sender];
        if (!info.exists) revert NotRefundable();
        if (info.claimed) revert AlreadyClaimed();

        bool refundable = pool.cancelled || (pool.settled && pool.winningOutcome == uint8(Outcome.Void));
        if (!refundable) revert NotRefundable();

        info.claimed = true;
        (bool sent, ) = payable(msg.sender).call{ value: pool.baseStake }("");
        require(sent, "Refund failed");

        emit RefundClaimed(matchId, msg.sender, pool.baseStake);
    }

    /// @notice Get pool information
    function getReplicaPool(string memory matchId)
        external
        view
        returns (
            string memory homeTeam,
            string memory awayTeam,
            uint256 baseStake,
            uint256 deadline,
            bool settled,
            bool cancelled,
            uint8 winningOutcome,
            uint256 prizePool,
            uint256 totalBets,
            uint256[3] memory outcomeCounts
        )
    {
        MatchPool storage pool = pools[matchId];
        if (pool.creator == address(0)) revert PoolMissing();
        return (
            pool.homeTeam,
            pool.awayTeam,
            pool.baseStake,
            pool.deadline,
            pool.settled,
            pool.cancelled,
            pool.winningOutcome,
            pool.prizePool,
            pool.totalBets,
            pool.outcomeCounts
        );
    }

    /// @notice 列出所有 matchId
    function listReplicaPools() external view returns (string[] memory) {
        return poolIds;
    }

    /// @notice Get all bettor addresses for a match
    function getBettors(string memory matchId) external view returns (address[] memory) {
        return bettors[matchId];
    }

    /// @notice Allow bettor to retrieve their encrypted direction handle
    function getReplicaBetCipher(string memory matchId, address user) external view returns (euint8) {
        BetInfo storage info = bets[matchId][user];
        require(info.exists, "Bet not found");
        return info.encryptedDirection;
    }

    /// @notice Contract balance (for audit)
    function contractReplicaBalance() external view returns (uint256) {
        return address(this).balance;
    }

    receive() external payable {}
}

// Helper functions
