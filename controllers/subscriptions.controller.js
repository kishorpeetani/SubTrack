import Subscription from "../models/subscription.model.js";

export const createSubscription = async (req, res, next) =>{
    try{
        const subscription = await Subscription.create({
            ...req.body,
            user: req.user._id
        });

        res.status(201).json({ success : true, data : subscription });

    }catch(error){
        next(error);
    }
}

export const getUserSubscriptions = async (req, res, next) =>{
    try {
        if(req.user.id !== req.params.id){
            const error = new Error('You are not owner');
            error.status = 401;
            throw error;
        }

        const subcriptions = await Subscription.find({ user : req.params.id });

        res.status(200).json({ success : true, data : subcriptions });
        
    } catch(error){
        next(error);
    }
}

export const updateSubscription = async(req, res, next) =>{
    try{
        const subscription = await Subscription.findById(req.params.id);
        if(!subscription){
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if(subscription.user.toString() !== req.user._id.toString()){
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        const updatedSubscription = await Subscription.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new : true}
        );

        res.status(200).json({ success : true, data : updatedSubscription});
    }
    catch(error){
        next(error);
    }
};

export const deleteSubscription = async(req, res, next)=>{
    try{
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user.id) {
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        await subscription.deleteOne();

        res.status(200).json({ success : true, message : "Subscription deleted "});
    }
    catch(error){
        next(error);
    }
};

export const cancelSubscription = async(req, res, next)=>{
    try{
        const subscription = await Subscription.findById(req.params.id);

        if(!subscription){
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if(subscription.user.toString() !== req.user._id.toString()){
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        if(subscription.status !== "active"){
            const error = new Error("Only active subscriptions can be cancelled");
            error.status = 400;
            throw error;
        }

        subscription.status = "cancelled";

        await subscription.save();

        res.status(200).json({ success : true, data : subscription });
    }
    catch(error){
        next(error);
    }
};

export const getUpcomingRenewals = async (req, res, next)=>{
    try{
        const today = new Date();
        const nextWeek = new Date();

        nextWeek.setDate(today.getDate() + 7);

        const subscriptions = await Subscription.find({
            user : req.user._id,
            renewalDate : {
                $gte : today,
                $lte : nextWeek
            }
        });

        if(subscriptions.length === 0){
            return res.status(200).json({
                success : true,
                message : "No upcoming renewals",
                data : subscriptions
            });
        }

        res.status(200).json({ success : true, data : subscriptions });
    }
    catch(error){
        next(error);
    }
};