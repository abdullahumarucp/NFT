import express from 'express';
import { getBlockchain, mineBlock, validateChain } from '../controllers/blockchainController.js';

const router = express.Router();

// Get the entire blockchain
router.get('/', getBlockchain);

// Mine a new block
router.post('/mine', mineBlock);

// Validate the blockchain
router.get('/validate', validateChain);

export default router; 