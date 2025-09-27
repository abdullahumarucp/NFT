import { Review } from "../models/reviews.model.js";
import {asynchandler} from '../utils/asynchandler.js'
import {apierror} from '../utils/apierror.js'
import {apiresponse}from  '../utils/responsehandler.js'

export const addReview = asynchandler(async (req, res) => {
    const { ratings, review } = req.body;
    const userId = req.user._id;

    if (!ratings || !review) {
        throw new apierror(400, "Ratings and review are required");
    }

    if (ratings < 1 || ratings > 5) {
        throw new apierror(400, "Rating must be between 1 and 5");
    }

    const newReview = await Review.create({
        user: userId,
        ratings,
        review
    });

    const populatedReview = await Review.findById(newReview._id)
        .populate('user', 'fullname email profile');

    return res.status(201).json(
        new apiresponse(201, populatedReview, "Review added successfully")
    );
});

export const getAllReviews = asynchandler(async (req, res) => {
    const reviews = await Review.find()
        .populate('user', 'fullname email profile')
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new apiresponse(200, reviews, "All reviews fetched successfully")
    );
});

export const getReviewById = asynchandler(async (req, res) => {
    const { id } = req.params;

    const review = await Review.findById(id)
        .populate('user', 'fullname email profile');

    if (!review) {
        throw new apierror(404, "Review not found");
    }

    return res.status(200).json(
        new apiresponse(200, review, "Review fetched successfully")
    );
});

export const updateReview = asynchandler(async (req, res) => {
    const { id } = req.params;
    const { ratings, review } = req.body;
    const userId = req.user._id;

    const existingReview = await Review.findById(id);

    if (!existingReview) {
        throw new apierror(404, "Review not found");
    }

    if (existingReview.user.toString() !== userId.toString()) {
        throw new apierror(403, "You can only update your own reviews");
    }

    const updatedReview = await Review.findByIdAndUpdate(
        id,
        {
            $set: {
                ratings,
                review
            }
        },
        { new: true }
    ).populate('user', 'fullname email profile');

    return res.status(200).json(
        new apiresponse(200, updatedReview, "Review updated successfully")
    );
});

export const deleteReview = asynchandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;

    const review = await Review.findById(id);

    if (!review) {
        throw new apierror(404, "Review not found");
    }

    if (review.user.toString() !== userId.toString()) {
        throw new apierror(403, "You can only delete your own reviews");
    }

    await Review.findByIdAndDelete(id);

    return res.status(200).json(
        new apiresponse(200, {}, "Review deleted successfully")
    );
});


