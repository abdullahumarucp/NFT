import Blockchain from '../libs/Blockchain.js';

const blockchain = new Blockchain();

export const getBlockchain = async (req, res) => {
    try {
        await blockchain.loadChain();
        res.json(blockchain.chain);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const mineBlock = async (req, res) => {
    try {
        const { data } = req.body;
        if (!data) {
            return res.status(400).json({ error: "Data is required" });
        }

        const newBlock = await blockchain.addBlock(data);
        res.status(201).json(newBlock);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const validateChain = async (req, res) => {
    try {
        await blockchain.loadChain();
        const isValid = await blockchain.isValidChain();
        res.json({ valid: isValid });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}; 