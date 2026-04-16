import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BrowserProvider } from 'ethers';

const HARDHAT_CHAIN_ID = 31337;
const HARDHAT_CHAIN_ID_HEX = '0x7A69';

const Web3Context = createContext();

export function Web3Provider({ children }) {
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [address, setAddress] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [networkError, setNetworkError] = useState(null);

    const switchToHardhat = async () => {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
            });
            return true;
        } catch (switchError) {
            // Chain not added to MetaMask — add it
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: HARDHAT_CHAIN_ID_HEX,
                            chainName: 'Hardhat Localhost',
                            rpcUrls: ['http://127.0.0.1:8545'],
                            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                        }],
                    });
                    return true;
                } catch (addError) {
                    console.error('Failed to add Hardhat network:', addError);
                    return false;
                }
            }
            console.error('Failed to switch network:', switchError);
            return false;
        }
    };

    const connect = useCallback(async () => {
        if (!window.ethereum) {
            alert('Please install MetaMask!');
            return;
        }

        try {
            setIsConnecting(true);
            setNetworkError(null);

            // Check and switch to correct network
            const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });
            if (parseInt(currentChainId, 16) !== HARDHAT_CHAIN_ID) {
                const switched = await switchToHardhat();
                if (!switched) {
                    setNetworkError('Please switch MetaMask to Hardhat Localhost (Chain ID 31337)');
                    return;
                }
            }

            const web3Provider = new BrowserProvider(window.ethereum);
            const accounts = await web3Provider.send('eth_requestAccounts', []);
            const web3Signer = await web3Provider.getSigner();

            setProvider(web3Provider);
            setSigner(web3Signer);
            setAddress(accounts[0]);
        } catch (error) {
            console.error('Wallet connection failed:', error);
            if (error.code === 4001) {
                // User rejected
                setNetworkError('Connection rejected by user');
            } else {
                setNetworkError('Connection failed: ' + (error.message || 'Unknown error'));
            }
        } finally {
            setIsConnecting(false);
        }
    }, []);

    const disconnect = useCallback(() => {
        setProvider(null);
        setSigner(null);
        setAddress(null);
        setNetworkError(null);
    }, []);

    useEffect(() => {
        if (!window.ethereum) return;

        const handleAccountsChanged = async (accounts) => {
            if (accounts.length > 0) {
                setAddress(accounts[0]);
                // Refresh signer when account changes
                try {
                    const web3Provider = new BrowserProvider(window.ethereum);
                    const web3Signer = await web3Provider.getSigner();
                    setProvider(web3Provider);
                    setSigner(web3Signer);
                } catch (e) {
                    console.error('Failed to refresh signer:', e);
                }
            } else {
                disconnect();
            }
        };

        const handleChainChanged = (chainId) => {
            const newChainId = parseInt(chainId, 16);
            if (newChainId !== HARDHAT_CHAIN_ID) {
                setNetworkError('Wrong network! Please switch to Hardhat Localhost (Chain ID 31337)');
                disconnect();
            } else {
                setNetworkError(null);
                // Reconnect on correct chain
                connect();
            }
        };

        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);

        return () => {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            window.ethereum.removeListener('chainChanged', handleChainChanged);
        };
    }, [connect, disconnect]);

    return (
        <Web3Context.Provider value={{
            provider,
            signer,
            address,
            connect,
            disconnect,
            isConnecting,
            networkError,
        }}>
            {children}
        </Web3Context.Provider>
    );
}

export const useWeb3 = () => useContext(Web3Context);
