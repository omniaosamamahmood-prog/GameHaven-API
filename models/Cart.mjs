import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        game: { type: mongoose.Schema.Types.ObjectId, ref: "Game" },
        quantity: { type: Number, default: 1 },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for total amount
cartSchema.virtual("totalAmount").get(function () {
  if (!this.items || this.items.length === 0) return 0;

  return this.items.reduce((total, item) => {
    const price = item.game && item.game.price ? item.game.price : 0;
    const quantity = item.quantity || 0;
    return total + price * quantity;
  }, 0);
});

// Virtual for item count
cartSchema.virtual("itemCount").get(function () {
  if (!this.items || this.items.length === 0) return 0;

  return this.items.reduce((total, item) => {
    return total + (item.quantity || 0);
  }, 0);
});

const Cart = mongoose.model("Cart", cartSchema);
export default Cart;
