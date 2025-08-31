const Web3 = window.Web3;
const CONTRACT_ADDRESS = '0x4a3200F0396Ef24F89e749584871c06F18d5f68A'; // Reemplaza con dirección real de Sepolia
const CONTRACT_ABI = [
  {
    "inputs": [
      {"internalType": "string","name": "_name","type": "string"},
      {"internalType": "string","name": "_category","type": "string"},
      {"internalType": "uint256","name": "_price","type": "uint256"},
      {"internalType": "uint256","name": "_stock","type": "uint256"},
      {"internalType": "string","name": "_description","type": "string"},
      {"internalType": "string[]","name": "_certifications","type": "string[]"}
    ],
    "name": "addProduct",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256","name": "_id","type": "uint256"},
      {"internalType": "uint256","name": "_quantity","type": "uint256"}
    ],
    "name": "buyProduct",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256","name": "_id","type": "uint256"}],
    "name": "getProduct",
    "outputs": [
      {"internalType": "string","name": "name","type": "string"},
      {"internalType": "string","name": "category","type": "string"},
      {"internalType": "uint256","name": "price","type": "uint256"},
      {"internalType": "uint256","name": "stock","type": "uint256"},
      {"internalType": "string","name": "description","type": "string"},
      {"internalType": "address","name": "producer","type": "address"},
      {"internalType": "bool","name": "verified","type": "bool"},
      {"internalType": "string[]","name": "certifications","type": "string[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {"inputs": [],"name": "productCount","outputs": [{"internalType": "uint256","name": "","type": "uint256"}],"stateMutability": "view","type": "function"},
  {"inputs": [{"internalType": "uint256","name": "","type": "uint256"}],"name": "products","outputs": [{"internalType": "uint256","name": "id","type": "uint256"},{"internalType": "string","name": "name","type": "string"},{"internalType": "string","name": "category","type": "string"},{"internalType": "uint256","name": "price","type": "uint256"},{"internalType": "uint256","name": "stock","type": "uint256"},{"internalType": "string","name": "description","type": "string"},{"internalType": "address","name": "producer","type": "address"},{"internalType": "bool","name": "verified","type": "bool"}],"stateMutability": "view","type": "function"}
];

let web3, account, contract;

async function connectWallet() {
  if (window.ethereum) {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      account = accounts[0];
      web3 = new Web3(window.ethereum);
      contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
      const chainId = await web3.eth.getChainId();
      if (chainId !== 11155111) {
        try {
          await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0xaa36a7' }] });
        } catch (switchErr) {
          if (switchErr.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: '0xaa36a7',
                chainName: 'Sepolia Test Network',
                nativeCurrency: { name: 'SepoliaETH', symbol: 'SEP', decimals: 18 },
                rpcUrls: ['https://sepolia.infura.io/v3/'],
                blockExplorerUrls: ['https://sepolia.etherscan.io/'],
              }],
            });
          }
        }
      }
      return account;
    } catch (err) {
      console.error(err);
      alert('Error conectando wallet');
    }
  } else {
    alert('Instala MetaMask');
  }
}

async function addProductToBlockchain(data) {
  if (!account) await connectWallet();
  const priceWei = web3.utils.toWei(data.price.toString(), 'ether'); // Asume precio en ETH; ajusta si es token
  return contract.methods.addProduct(
    data.name,
    data.category,
    priceWei,
    data.stock,
    data.description,
    data.certifications
  ).send({ from: account });
}

async function buyProduct(id, quantity, valueWei) {
  if (!account) await connectWallet();
  return contract.methods.buyProduct(id, quantity).send({ from: account, value: valueWei });
}

async function getProduct(id) {
  if (!account) await connectWallet();
  return contract.methods.getProduct(id).call();
}

// Función para desconectar (reset)
function disconnectWallet() {
  account = null;
  // Actualiza UI
}