import { createContext, useContext, useState, useEffect } from 'react';
import { BrowserProvider } from 'ethers';

const Web3Context = createContext();

export function Web3Provider({ children }) {
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [address, setAddress] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);

    const connect = async () => {
        if (window.ethereum) {
            try {
                setIsConnecting(true);
                const web3Provider = new BrowserProvider(window.ethereum);
                const accounts = await web3Provider.send("eth_requestAccounts", []);
                const web3Signer = await web3Provider.getSigner();

                setProvider(web3Provider);
                setSigner(web3Signer);
                setAddress(accounts[0]);
            } catch (error) {
                console.error("Wallet connection failed:", error);
            } finally {
                setIsConnecting(false);
            }
        } else {
            alert("Please install MetaMask!");
        }
    };

    const disconnect = () => {
        setProvider(null);
        setSigner(null);
        setAddress(null);
    };

    useEffect(() => {
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length > 0) {
                    setAddress(accounts[0]);
                } else {
                    disconnect();
                }
            });
        }
    }, []);

    return (
        <Web3Context.Provider value={{
            provider,
            signer,
            address,
            connect,
            disconnect,
            isConnecting
        }}>
            {children}
        </Web3Context.Provider>
    );
}

export const useWeb3 = () => useContext(Web3Context);
