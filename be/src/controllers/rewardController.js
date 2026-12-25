import { success } from '../utils/success.js';
import * as rewardService from '../servers/rewardService.js';

export const getTasks = async (req, res) => {
  const data = await rewardService.getUserTasksOverview(req.user._id);
  return success(res, data, 'Lấy danh sách nhiệm vụ thành công');
};

export const claimTask = async (req, res) => {
  const data = await rewardService.claimUserTask(req.user._id, req.params.taskCode);
  return success(
    res,
    data,
    `Nhận thưởng +${data.claim.rewardAmount.toLocaleString('vi-VN')}đ vào ví thành công!`,
    201
  );
};
