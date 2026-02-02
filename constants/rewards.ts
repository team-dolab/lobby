import { RankReward } from '@/types';

// 등수별 경험치/크레딧 보상
export const RANK_REWARDS: RankReward[] = [
  { rank: 1, exp: 100, credit: 50 },
  { rank: 2, exp: 80, credit: 40 },
  { rank: 3, exp: 70, credit: 35 },
  { rank: 4, exp: 60, credit: 30 },
  { rank: 5, exp: 50, credit: 25 },
  { rank: 6, exp: 45, credit: 22 },
  { rank: 7, exp: 40, credit: 20 },
  { rank: 8, exp: 35, credit: 17 },
  { rank: 9, exp: 30, credit: 15 },
  { rank: 10, exp: 25, credit: 12 },
  { rank: 11, exp: 20, credit: 10 },
  { rank: 12, exp: 15, credit: 8 },
];

// 설문조사 보너스 경험치
export const SURVEY_BONUS_EXP = 20;

// 레벨업에 필요한 경험치
export const getLevelRequiredExp = (level: number): number => {
  return level * 100;
};

// 현재 레벨 계산
export const calculateLevel = (totalExp: number): number => {
  let level = 1;
  let requiredExp = 0;

  while (totalExp >= requiredExp + getLevelRequiredExp(level)) {
    requiredExp += getLevelRequiredExp(level);
    level++;
  }

  return level;
};

// 다음 레벨까지 남은 경험치
export const getExpToNextLevel = (totalExp: number): number => {
  const level = calculateLevel(totalExp);
  let expUsed = 0;

  for (let i = 1; i < level; i++) {
    expUsed += getLevelRequiredExp(i);
  }

  return getLevelRequiredExp(level) - (totalExp - expUsed);
};

// 등수에 해당하는 보상 가져오기
export const getRewardByRank = (rank: number): RankReward => {
  const reward = RANK_REWARDS.find(r => r.rank === rank);
  return reward || { rank, exp: 10, credit: 5 };
};
