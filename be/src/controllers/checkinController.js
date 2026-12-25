import { success } from '../utils/success.js';
import * as checkinService from '../servers/checkinService.js';

export const getStatus = async (req, res) => {
  const data = await checkinService.getCheckinStatus(req.user._id);
  return success(res, data, 'Lấy trạng thái điểm danh thành công');
};

export const checkinToday = async (req, res) => {
  const data = await checkinService.performDailyCheckin(req.user._id);
  return success(
    res,
    data,
    `Điểm danh Ngày ${data.checkin.streakDay} thành công! +${data.checkin.rewardAmount.toLocaleString('vi-VN')}đ vào ví`,
    201
  );
};
