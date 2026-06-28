import { Router } from "express";
import { authorize } from "../middleware/auth.middleware.js";
import { 
    createSubscription, 
    getUserSubscriptions, 
    updateSubscription, 
    deleteSubscription, 
    cancelSubscription, 
    getUpcomingRenewals 
} from "../controllers/subscriptions.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.post('/', authorize, createSubscription);

subscriptionRouter.put('/:id', authorize, updateSubscription);

subscriptionRouter.delete('/:id', authorize, deleteSubscription);

subscriptionRouter.get('/user/:id', authorize, getUserSubscriptions);

subscriptionRouter.put('/:id/cancel', authorize, cancelSubscription);

subscriptionRouter.get('/upcoming-renewals', authorize, getUpcomingRenewals);

/* subscriptionRouter.get('/', (req, res)=>{
    res.send({ title : "GET all subscriptions"});
});

subscriptionRouter.get('/:id', (req, res)=>{
    res.send({ title : "GET subscription details"});
}); */


export default subscriptionRouter;