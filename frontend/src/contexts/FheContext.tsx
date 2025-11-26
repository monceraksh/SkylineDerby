import React, { createContext, useContext, useState, useEffect } from "react";
import { createInstance, FhevmInstance } from "fhevmjs";
import { useAccount, usePublicClient } from "wagmi";
import { SEPOLIA_CHAIN_ID } from "@/constants/contracts";

interface FheContextType {
  instance: FhevmInstance | null;
  isInitializing: boolean;
  error: string | null;
}

const FheContext = createContext<FheContextType>({
  instance: null,
  isInitializing: false,
  error: null,
});

export const useFhe = () => {
  const context = useContext(FheContext);
  if (!context) {
    throw new Error("useFhe must be used within FheProvider");
  }
  return context;
};

export const FheProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [instance, setInstance] = useState<FhevmInstance | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();

  useEffect(() => {
    const initFhe = async () => {
      if (!isConnected || instance) return;

      setIsInitializing(true);
      setError(null);

      try {
        // Create FHE instance for Sepolia network
        const fheInstance = await createInstance({
          chainId: SEPOLIA_CHAIN_ID,
          networkUrl: publicClient?.transport.url || "https://rpc.sepolia.org",
        });

        setInstance(fheInstance);
      } catch (err) {
        console.error("Failed to initialize FHE instance:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsInitializing(false);
      }
    };

    initFhe();
  }, [isConnected, instance, publicClient]);

  return (
    <FheContext.Provider value={{ instance, isInitializing, error }}>
      {children}
    </FheContext.Provider>
  );
};
