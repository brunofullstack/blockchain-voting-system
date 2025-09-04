const express = require('express');
const Web3 = require('web3');
const cors = require('cors');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Carregar informações do contrato
const contractInfo = JSON.parse(fs.readFileSync('contract-info.json'));
const contractAddress = contractInfo.address;
const contractABI = contractInfo.abi;

// Configuração Web3
const web3 = new Web3(process.env.BLOCKCHAIN_URL || 'http://localhost:8545');
const votingContract = new web3.eth.Contract(contractABI, contractAddress);

// Endpoints
app.post('/candidates', async (req, res) => {
  try {
    const { name, privateKey } = req.body;
    
    const account = web3.eth.accounts.privateKeyToAccount(privateKey);
    web3.eth.accounts.wallet.add(account);
    
    const tx = votingContract.methods.addCandidate(name);
    const gas = await tx.estimateGas({ from: account.address });
    const gasPrice = await web3.eth.getGasPrice();
    
    const result = await tx.send({
      from: account.address,
      gas,
      gasPrice
    });
    
    res.json({ success: true, transactionHash: result.transactionHash });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/candidates', async (req, res) => {
  try {
    const candidates = await votingContract.methods.getCandidates().call();
    const formattedCandidates = candidates.map(candidate => ({
      id: candidate.id.toString(),
      name: candidate.name,
      voteCount: candidate.voteCount.toString()
    }));
    
    res.json(formattedCandidates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/vote', async (req, res) => {
  try {
    const { candidateId, privateKey } = req.body;
    
    const account = web3.eth.accounts.privateKeyToAccount(privateKey);
    web3.eth.accounts.wallet.add(account);
    
    const tx = votingContract.methods.vote(candidateId);
    const gas = await tx.estimateGas({ from: account.address });
    const gasPrice = await web3.eth.getGasPrice();
    
    const result = await tx.send({
      from: account.address,
      gas,
      gasPrice
    });
    
    res.json({ success: true, transactionHash: result.transactionHash });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/winner', async (req, res) => {
  try {
    const winner = await votingContract.methods.getWinner().call();
    res.json({
      id: winner.id.toString(),
      name: winner.name,
      voteCount: winner.voteCount.toString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Contract address: ${contractAddress}`);
});
