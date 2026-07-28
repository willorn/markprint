export interface YuSixthPlate {
  id: number;
  filename: string;
  answer: string;
}

const answers = [
  '606',
  '兔子',
  '69',
  '88',
  '60',
  '162',
  '916',
  '56',
  '628',
  '602',
  '268',
  '985',
  '6289',
  '6098',
  '2901',
  '8609',
  '大熊猫',
  '△/○',
  '○',
  '牛',
  '蜻蜓',
  '鹅',
  '金鱼',
  '燕子',
  '羊',
  '兔子',
  '蝴蝶',
  '○/剪刀',
  '899/022',
  '621/989',
  '单色图-红色',
  '单色图-黄色',
  '单色图-蓝色',
  '单色图-绿色',
  '单色图-紫色',
  '两颗星星',
  '522',
  '825',
  '58',
  '0/9',
  '△/□',
  '86',
  '壶',
  '21',
  '52',
  '69',
  '○/○',
  '□/△',
];

export const yuSixthPlates: YuSixthPlate[] = answers.map((answer, index) => {
  const id = index + 1;
  return {
    id,
    filename: `${String(id).padStart(3, '0')}.jpg`,
    answer,
  };
});

export const yuSixthSource =
  'https://github.com/lrm2017/color_weakness_detector/tree/main/downloaded_images';
