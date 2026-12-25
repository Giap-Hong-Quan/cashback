export type RewardTaskCode = 'FIRST_ORDER' | 'TWENTY_ORDERS';
export type RewardTaskStatus = 'IN_PROGRESS' | 'CLAIMABLE' | 'CLAIMED';

export interface RewardTaskItem {
  code: RewardTaskCode;
  badge: string;
  title: string;
  description: string;
  targetOrders: number;
  currentOrders: number;
  rewardAmount: number;
  isFeatured: boolean;
  status: RewardTaskStatus;
  claimedAt: string | null;
}

export interface RewardTasksOverviewData {
  approvedOrdersCount: number;
  totalPool: number;
  claimedCount: number;
  claimableCount: number;
  totalTasks: number;
  tasks: RewardTaskItem[];
}

export interface ClaimTaskResponseData {
  claim: {
    id: string;
    taskCode: RewardTaskCode;
    rewardAmount: number;
    claimedAt: string;
  };
  availableBalance: number;
  transactionId: string;
  overview: RewardTasksOverviewData;
}
