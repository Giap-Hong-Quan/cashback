import mongoose from 'mongoose';

const taskClaimSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    taskCode: {
      type: String,
      required: true,
      enum: ['FIRST_ORDER', 'TWENTY_ORDERS'],
    },
    rewardAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    approvedOrdersAtClaim: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Ràng buộc UNIQUE ở tầng DB: mỗi user chỉ nhận thưởng mỗi nhiệm vụ tối đa 1 lần
taskClaimSchema.index({ userId: 1, taskCode: 1 }, { unique: true });

const TaskClaim = mongoose.model('TaskClaim', taskClaimSchema);

export default TaskClaim;
