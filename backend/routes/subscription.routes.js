import { Router } from "express";
import { authorize } from "../middleware/auth.middleware.js";
import {
    createSubscription,
    getUserSubscriptions,
    updateSubscription,
    deleteSubscription,
    renewSubscription,
    cancelSubscription,
    archiveSubscription,
    getUpcomingRenewals
} from "../controllers/subscriptions.controller.js";
import { getSubscriptions, getSubscriptionById } from "../controllers/subscriptions.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.post('/', authorize, createSubscription);

// list / search / filter / sort
subscriptionRouter.get('/', authorize, getSubscriptions);

subscriptionRouter.get('/user/:id', authorize, getUserSubscriptions);

subscriptionRouter.get('/upcoming-renewals', authorize, getUpcomingRenewals);

// single
subscriptionRouter.get('/:id', authorize, getSubscriptionById);

subscriptionRouter.put('/:id', authorize, updateSubscription);

subscriptionRouter.delete('/:id', authorize, deleteSubscription);

subscriptionRouter.put('/:id/renew', authorize, renewSubscription);

subscriptionRouter.put('/:id/cancel', authorize, cancelSubscription);

subscriptionRouter.put('/:id/archive', authorize, archiveSubscription);

/* subscriptionRouter.get('/', (req, res)=>{
    res.send({ title : "GET all subscriptions"});
});

subscriptionRouter.get('/:id', (req, res)=>{
    res.send({ title : "GET subscription details"});
}); */


export default subscriptionRouter;
