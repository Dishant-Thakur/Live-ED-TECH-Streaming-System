const mongoose = require("mongoose");
const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        thumbnail: {
            type: String,
            required: true,
            trim: true
        },

        price: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: function (value) {
                    return value <= this.originalPrice;
                },
                message: "Selling price cannot exceed original price."
            }
        },

        originalPrice: {
            type: Number,
            required: true,
            min: 1
        },

        discountPercentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },

        isPublished: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

courseSchema.pre("validate", function () {
    if (this.originalPrice > 0 && this.price <= this.originalPrice) {
        this.discountPercentage = Math.round(
            ((this.originalPrice - this.price) / this.originalPrice) * 100
        );
    }
});

module.exports = mongoose.model("Course", courseSchema);
