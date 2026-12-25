export interface CheckinRewardConfig {
  day: number;
  reward: number;
  isSpecial: boolean;
}

export interface CheckinHistoryItem {
  id: string;
  checkinDate: string;
  streakDay: number;
  rewardAmount: number;
  createdAt: string;
}

export interface CheckinStatusData {
  todayDate: string;
  checkedInToday: boolean;
  completedDays: number;
  todayDayNumber: number;
  todayReward: number;
  weeklyEarned: number;
  daysLeftToJackpot: number;
  availableBalance: number;
  rewards: CheckinRewardConfig[];
  history: CheckinHistoryItem[];
}

export interface PerformCheckinResponseData {
  checkin: CheckinHistoryItem;
  availableBalance: number;
  transactionId: string;
  status: CheckinStatusData;
}
