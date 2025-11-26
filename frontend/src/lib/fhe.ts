import { bytesToHex, getAddress } from "viem";
import type { Address } from "viem";
import { SKYLINE_DERBY_ADDRESS } from "@/constants/contracts";

declare global {
    interface Window {
        RelayerSDK?: any;
        relayerSDK?: any;
        ethereum?: any;
        okxwallet?: any;
    }
}

let fheInstance: any = null;

const getSDK = () => {
    if (typeof window === "undefined") {
        throw new Error("FHE SDK requires a browser environment");
    }
    const sdk = window.RelayerSDK || window.relayerSDK;
    if (!sdk) {
        throw new Error("Relayer SDK not loaded. Ensure the CDN script tag is present.");
    }
    return sdk;
};

export const initializeFHE = async (provider?: any) => {
    if (fheInstance) return fheInstance;
    if (typeof window === "undefined") {
        throw new Error("FHE SDK requires a browser environment");
    }

    const ethereumProvider =
        provider || window.ethereum || window.okxwallet?.provider || window.okxwallet;
    if (!ethereumProvider) {
        throw new Error("No wallet provider detected. Connect a wallet first.");
    }

    const sdk = getSDK();
    const { initSDK, createInstance, SepoliaConfig } = sdk;
    await initSDK();
    const config = { ...SepoliaConfig, network: ethereumProvider };
    fheInstance = await createInstance(config);
    return fheInstance;
};

const getInstance = async (provider?: any) => {
    if (fheInstance) return fheInstance;
    return initializeFHE(provider);
};

/**
 * Encrypt bet direction (euint8) for placing a bet
 * @param direction - 0=Home, 1=Draw, 2=Away
 * @param userAddress - User's wallet address
 * @param provider - Optional wallet provider
 */
export const encryptBetDirection = async (
    direction: 0 | 1 | 2,
    userAddress: Address,
    provider?: any
) => {
    if (direction < 0 || direction > 2) {
        throw new Error("Direction must be 0 (Home), 1 (Draw), or 2 (Away)");
    }

    console.log('[FHE] Encrypting bet direction:', { direction, userAddress });
    const instance = await getInstance(provider);
    const contractAddr = getAddress(SKYLINE_DERBY_ADDRESS);
    const userAddr = getAddress(userAddress);

    console.log('[FHE] Creating encrypted input for:', {
        contract: contractAddr,
        user: userAddr,
    });

    const input = instance.createEncryptedInput(contractAddr, userAddr);
    input.add8(direction);  // euint8 for direction

    console.log('[FHE] Encrypting input...');
    const { handles, inputProof } = await input.encrypt();
    console.log('[FHE] Encryption complete, handles:', handles.length);

    if (handles.length < 1) {
        throw new Error('FHE SDK returned insufficient handles');
    }

    return {
        directionHandle: bytesToHex(handles[0]) as `0x${string}`,
        proof: bytesToHex(inputProof) as `0x${string}`,
    };
};

/**
 * Get FHE instance (for advanced usage)
 */
export const getFHEInstance = async (provider?: any) => {
    return getInstance(provider);
};
