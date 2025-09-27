import { NFT } from "../models/nft.model.js";
import { User } from "../models/user.model.js";
import { Coin } from "../models/coin.model.js";
import { apiresponse } from "../utils/responsehandler.js";
import { asynchandler } from "../utils/asynchandler.js";
import { apierror } from "../utils/apierror.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createNFT = asynchandler(async (req, res) => {
  const { name, description, price } = req.body;
  const image = req.file;
  if (!name || !description || !price || !image) {
    throw new apierror(400, "All fields are required");
  }
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new apierror(404, "User not found");
  }
  const nft = await NFT.create({
    name,
    description,
    image: image.filename,
    price,
    creator: user._id,
    owner: user._id,
  });
  user.nfts.push(nft._id);
  await user.save();
  return res
    .status(201)
    .json(new apiresponse(201, nft, "NFT created successfully"));
});

export const getallnfts = asynchandler(async (req, res) => {
  const nfts = await NFT.find({})
    .populate("owner", "-password")
    .populate("creator", "-password")
    .populate("bids.bidder", "-password")
    .populate("bids.coinId");
  return res
    .status(200)
    .json(new apiresponse(200, nfts, "All NFTs fetched successfully"));
});

export const getnftbyid = asynchandler(async (req, res) => {
  const { id } = req.params;
  const nft = await NFT.findById(id)
    .populate("owner", "-password")
    .populate("creator", "-password")
    .populate("bids.bidder", "-password")
    .populate("bids.coinId");
  if (!nft) {
    throw new apierror(404, "NFT not found");
  }
  return res
    .status(200)
    .json(new apiresponse(200, nft, "NFT fetched successfully"));
});

export const updatenft = asynchandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, price } = req.body;
  const image = req.file;

  const existingNft = await NFT.findById(id);
  if (!existingNft) {
    throw new apierror(404, "NFT not found");
  }

  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (price !== undefined) updateData.price = price;
  if (image) {
    try {
      const oldImagePath = path.join(
        process.cwd(),
        "public",
        existingNft.image
      );
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      } else {
        console.log("Old image file not found at path:", oldImagePath);
      }
    } catch (error) {
      console.error("Error deleting old image:", error);
    }
    updateData.image = image.filename;
  }

  const nft = await NFT.findByIdAndUpdate(
    id,
    { $set: { ...existingNft.toObject(), ...updateData } },
    { new: true }
  );
  return res
    .status(200)
    .json(new apiresponse(200, nft, "NFT updated successfully"));
});

export const deletenft = asynchandler(async (req, res) => {
  const { id } = req.params;
  const nft = await NFT.findById(id);
  if (!nft) {
    throw new apierror(404, "NFT not found");
  }
  try {
    const imagePath = path.join(process.cwd(), "public", nft.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    } else {
      console.log("Image file not found at path:", imagePath);
    }
  } catch (error) {
    console.error("Error deleting image file:", error);
  }
  const deletedNft = await NFT.findByIdAndDelete(id);
  return res
    .status(200)
    .json(new apiresponse(200, deletedNft, "NFT deleted successfully"));
});

export const transferNFT = asynchandler(async (req, res) => {
  const { id } = req.params;
  const { to } = req.body;

  const nft = await NFT.findById(id);
  if (!nft) {
    throw new apierror(404, "NFT not found");
  }
  if (!nft.owner) {
    throw new apierror(403, "This NFT has no owner");
  }
  if (nft.owner.toString() !== req.user.id) {
    throw new apierror(403, "You are not the owner of this NFT");
  }

  const recipientUser = await User.findById(to);
  if (!recipientUser) {
    throw new apierror(404, "Recipient user not found");
  }

  if (nft.bids && nft.bids.length > 0) {
    const highestBid = nft.bids.reduce((prev, current) =>
      prev.price > current.price ? prev : current
    );

    if (highestBid.bidder.toString() === to) {
      console.log("Transferring to highest bidder");
      console.log("Highest bid:", highestBid);

      if (!highestBid.coinId) {
        console.log("Old bid format detected, skipping coin transfer");
      } else {
        console.log("Processing coin transfer");
        const coin = await Coin.findById(highestBid.coinId);
        if (!coin) {
          throw new apierror(404, "Coin not found");
        }

        // Deduct from bidder's locked coins (already locked during bid)
        const bidder = await User.findById(highestBid.bidder);
        const bidderLockedCoin = bidder.lockedCoins.find(
          (c) => c.coinId.toString() === highestBid.coinId.toString()
        );
        if (!bidderLockedCoin || bidderLockedCoin.amount < highestBid.amount) {
          throw new apierror(
            400,
            "Insufficient locked coins to complete the transfer"
          );
        }
        bidderLockedCoin.amount -= highestBid.amount;
        if (bidderLockedCoin.amount === 0) {
          bidder.lockedCoins = bidder.lockedCoins.filter((c) => c.amount > 0);
        }

        // Add to owner's coins
        const owner = await User.findById(nft.owner);
        const ownerCoinIndex = owner.coins.findIndex(
          (c) => c.coinId.toString() === highestBid.coinId.toString()
        );
        if (ownerCoinIndex !== -1) {
          owner.coins[ownerCoinIndex].amount += highestBid.amount;
        } else {
          owner.coins.push({
            coinId: highestBid.coinId,
            amount: highestBid.amount,
          });
        }
        await owner.save();

        // Release locked coins for other bidders
        for (const bid of nft.bids) {
          if (bid.bidder.toString() !== to) {
            const otherBidder = await User.findById(bid.bidder);
            const otherLockedCoin = otherBidder.lockedCoins.find(
              (c) => c.coinId.toString() === bid.coinId.toString()
            );
            if (otherLockedCoin) {
              otherLockedCoin.amount -= bid.amount;
              if (otherLockedCoin.amount === 0) {
                otherBidder.lockedCoins = otherBidder.lockedCoins.filter(
                  (c) => c.amount > 0
                );
              }
              await otherBidder.save();
            }
          }
        }
        nft.bids = [];
      }
    }
  }

  const currentOwner = await User.findById(nft.owner);
  if (currentOwner) {
    currentOwner.nfts = currentOwner.nfts.filter(
      (nftId) => nftId.toString() !== id
    );
    await currentOwner.save();
  }
  recipientUser.nfts.push(nft._id);
  await recipientUser.save();
  nft.owner = to;
  await nft.save();
  return res
    .status(200)
    .json(new apiresponse(200, nft, "NFT transferred successfully"));
});

export const transfernftbyemail = asynchandler(async (req, res) => {
  const { id } = req.params;
  const { email } = req.body;

  const nft = await NFT.findById(id);
  if (!nft) {
    throw new apierror(404, "NFT not found");
  }
  if (!nft.owner) {
    throw new apierror(403, "This NFT has no owner");
  }
  if (nft.owner.toString() !== req.user.id) {
    throw new apierror(403, "You are not the owner of this NFT");
  }

  const recipientUser = await User.findOne({ email });
  if (!recipientUser) {
    throw new apierror(404, "Recipient user not found");
  }

  if (nft.bids && nft.bids.length > 0) {
    const highestBid = nft.bids.reduce((prev, current) =>
      prev.price > current.price ? prev : current
    );

    if (highestBid.bidder.toString() === recipientUser._id.toString()) {
      console.log("Transferring to highest bidder");
      console.log("Highest bid:", highestBid);

      if (!highestBid.coinId) {
        console.log("Old bid format detected, skipping coin transfer");
      } else {
        console.log("Processing coin transfer");
        const coin = await Coin.findById(highestBid.coinId);
        if (!coin) {
          throw new apierror(404, "Coin not found");
        }

        const bidder = await User.findById(highestBid.bidder);
        const bidderLockedCoin = bidder.lockedCoins.find(
          (c) => c.coinId.toString() === highestBid.coinId.toString()
        );
        if (!bidderLockedCoin || bidderLockedCoin.amount < highestBid.amount) {
          throw new apierror(
            400,
            "Insufficient locked coins to complete the transfer"
          );
        }
        bidderLockedCoin.amount -= highestBid.amount;
        if (bidderLockedCoin.amount === 0) {
          bidder.lockedCoins = bidder.lockedCoins.filter((c) => c.amount > 0);
        }

        const owner = await User.findById(nft.owner);
        const ownerCoinIndex = owner.coins.findIndex(
          (c) => c.coinId.toString() === highestBid.coinId.toString()
        );
        if (ownerCoinIndex !== -1) {
          owner.coins[ownerCoinIndex].amount += highestBid.amount;
        } else {
          owner.coins.push({
            coinId: highestBid.coinId,
            amount: highestBid.amount,
          });
        }
        await owner.save();

        for (const bid of nft.bids) {
          if (bid.bidder.toString() !== recipientUser._id.toString()) {
            const otherBidder = await User.findById(bid.bidder);
            const otherLockedCoin = otherBidder.lockedCoins.find(
              (c) => c.coinId.toString() === bid.coinId.toString()
            );
            if (otherLockedCoin) {
              otherLockedCoin.amount -= bid.amount;
              if (otherLockedCoin.amount === 0) {
                otherBidder.lockedCoins = otherBidder.lockedCoins.filter(
                  (c) => c.amount > 0
                );
              }
              await otherBidder.save();
            }
          }
        }
        nft.bids = [];
      }
    }
  }

  const currentOwner = await User.findById(nft.owner);
  if (currentOwner) {
    currentOwner.nfts = currentOwner.nfts.filter(
      (nftId) => nftId.toString() !== id
    );
    await currentOwner.save();
  }
  recipientUser.nfts.push(nft._id);
  await recipientUser.save();
  nft.owner = recipientUser._id;
  await nft.save();
  return res
    .status(200)
    .json(new apiresponse(200, nft, "NFT transferred successfully"));
});

export const bidOnNFT = asynchandler(async (req, res) => {
  const { id } = req.params;
  const { coinId, amount } = req.body;

  if (!coinId || !amount) {
    throw new apierror(400, "Coin ID and amount are required");
  }

  const nft = await NFT.findById(id);
  if (!nft) {
    throw new apierror(404, "NFT not found");
  }

  const user = await User.findById(req.user.id).populate("coins.coinId");
  if (!user) {
    throw new apierror(404, "User not found");
  }

  const userCoin = user.coins.find((c) => c.coinId._id.toString() === coinId);
  if (!userCoin) {
    throw new apierror(404, "User does not own this coin");
  }

  const coin = await Coin.findById(coinId);
  if (!coin) {
    throw new apierror(404, "Coin not found");
  }

  const totalBidValue = amount * coin.rate[coin.rate.length - 1].rate;
  if (userCoin.amount < amount) {
    throw new apierror(400, "Insufficient coins to place the bid");
  }

  // Lock coins for the bid
  const lockedCoinIndex = user.lockedCoins.findIndex(
    (c) => c.coinId.toString() === coinId
  );
  if (lockedCoinIndex !== -1) {
    user.lockedCoins[lockedCoinIndex].amount += amount;
  } else {
    user.lockedCoins.push({ coinId, amount });
  }
  userCoin.amount -= amount; // Deduct from available coins
  await user.save();

  const bid = {
    price: totalBidValue,
    bidder: req.user.id,
    coinId,
    amount,
    createdAt: new Date(),
  };
  nft.bids.push(bid);
  await nft.save();

  console.log("Bid placed and coins locked:", bid);
  return res
    .status(200)
    .json(new apiresponse(200, nft, "Bid placed successfully"));
});

export const getallbids = asynchandler(async (req, res) => {
  const bids = await NFT.find({ "bids.0": { $exists: true } })
    .populate({ path: "bids.bidder", select: "-password" })
    .select("name description image price bids");
  return res
    .status(200)
    .json(new apiresponse(200, bids, "All bids fetched successfully"));
});

export const getusernfts = asynchandler(async (req, res) => {
  const nfts = await NFT.find({ owner: req.user.id }).populate(
    "creator",
    "-password"
  );
  return res
    .status(200)
    .json(new apiresponse(200, nfts, "All user NFTs fetched successfully"));
});
