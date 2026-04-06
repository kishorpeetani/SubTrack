import { Router } from "express";

const subscriptionRouter = Router();

subscriptionRouter.get('/', (req, res)=>{
    res.send({ title : "GET all subscriptions"});
});

subscriptionRouter.get('/:id', (req, res)=>{
    res.send({ title : "GET subscription details"});
});

subscriptionRouter.post('/', (req, res)=>{
    res.send({ title : "CREATE a subscription"});
});

subscriptionRouter.put('/:id', (req, res)=>{
    res.send({ title : "UPDATE a subscription"});
});

subscriptionRouter.delete('/:id', (req, res)=>{
    res.send({ title : "DELETE a subscriptions"});
});

subscriptionRouter.get('/user/:id', (req, res)=>{
    res.send({ title : "GET all users subscriptions"});
});

subscriptionRouter.put('/:id/cancel', (req, res)=>{
    res.send({ title : "CANCEL subscription"});
});

subscriptionRouter.get('/upcoming-renewals', (req, res)=>{
    res.send({ title : "GET subscription"});
});

export default subscriptionRouter;