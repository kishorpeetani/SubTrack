import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    name:{
        type : String,
        required : [true, 'Subscription name required'],
        trim : true,
        minLength : 2,
        maxLength : 50
    },
    price : {
        type: Number,
        required : [true, 'price required'],
        min : [0, 'price > 0'],
        max : [1000, 'price < 1000'],
    },
    currency : {
        type :String,
        enum : ['USD','Rs'],
        default : 'Rs'
    },
    frequency : {
        type: String,
        enum : ['daily', 'weekly', 'monthly', 'yearly']
    },
    category : {
        type : String,
        enum : ['sports', 'entertainment', 'lifestyle', 'news', 'technology', 'finance', 'politics', 'other'],
        required : true
    },
    paymentMethod : {
        type : String,
        required : true,
        trim : true
    },
    status : {
        type : String,
        enum : ['active', 'expired', 'cancelled'],
        default : 'active'
    },
    startDate : {
        type : Date,
        required : true,
        validate : {
            validator : (value) => value <= new Date(),
            message : 'Start date must be today or earlier',
        } 
    },
    renewalDate : {
        type : Date,
        validate : {
            validator : function (value) {
                return  value > this.startDate;
            },
            message : 'Renewal date must be after start date',
        } 
    },
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true,
        index : true
    }
}, {timestamps: true});

subscriptionSchema.pre('save', function (next) {
    if(!this.renewalDate){
        const renewalPeriods = {
            daily : 1,
            weekly : 7,
            monthly : 30,
            yearly : 365
        };

        this.renewalDate = new Date(this.startDate);
        this.renewalDate.setDate(this.renewalDate.getDate() + renewalPeriods[this.frequency]);   
    }
    
    if(this.renewalDate < new Date()){
        this.status = 'expired';
    }

    next();
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;