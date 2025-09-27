import crypto from 'crypto';
import Block from '../models/Block.js';

class Blockchain {
    constructor() {
        this.chain = [];
    }

    async createGenesisBlock() {
        const genesisBlock = new Block({
            index: 0,
            timestamp: Date.now(),
            data: "Genesis Block",
            previousHash: "0",
            hash: this.calculateHash(0, "0", Date.now(), "Genesis Block")
        });
        await genesisBlock.save();
        this.chain.push(genesisBlock);
        return genesisBlock;
    }

    calculateHash(index, previousHash, timestamp, data) {
        return crypto
            .createHash("sha256")
            .update(index + previousHash + timestamp + JSON.stringify(data))
            .digest("hex");
    }

    async getLatestBlock() {
        if (this.chain.length === 0) {
            await this.createGenesisBlock();
        }
        return this.chain[this.chain.length - 1];
    }

    async addBlock(data) {
        const latestBlock = await this.getLatestBlock();
        const newBlock = new Block({
            index: this.chain.length,
            timestamp: Date.now(),
            data: data,
            previousHash: latestBlock.hash,
            hash: this.calculateHash(
                this.chain.length,
                latestBlock.hash,
                Date.now(),
                data
            )
        });
        await newBlock.save();
        this.chain.push(newBlock);
        return newBlock;
    }

    async isValidChain() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            if (currentBlock.hash !== this.calculateHash(
                currentBlock.index,
                currentBlock.previousHash,
                currentBlock.timestamp,
                currentBlock.data
            )) {
                return false;
            }

            if (currentBlock.previousHash !== previousBlock.hash) {
                return false;
            }
        }
        return true;
    }

    async loadChain() {
        this.chain = await Block.find().sort({ index: 1 });
    }
}

export default Blockchain; 