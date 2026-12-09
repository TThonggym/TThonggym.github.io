/**
 * Curated gym exercise library with biomechanics cues, common mistakes,
 * target muscles, and recommended rep/RPE schemes.
 */
export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Ngực', side: 'front' },
  { id: 'back', label: 'Lưng', side: 'back' },
  { id: 'shoulders', label: 'Vai', side: 'both' },
  { id: 'biceps', label: 'Tay trước', side: 'front' },
  { id: 'triceps', label: 'Tay sau', side: 'back' },
  { id: 'quads', label: 'Đùi trước', side: 'front' },
  { id: 'hamstrings', label: 'Đùi sau', side: 'back' },
  { id: 'glutes', label: 'Mông', side: 'back' },
  { id: 'calves', label: 'Bắp chân', side: 'back' },
  { id: 'core', label: 'Bụng / Core', side: 'front' },
];

export const EXERCISES = [
  {
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    viName: 'Đẩy ngực ngang thanh đòn',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    pattern: 'push',
    defaultSets: 4,
    repRange: '6-10',
    rpeTarget: '7.5-9',
    restSec: 150,
    poseType: 'press',
    setup: [
      'Nằm trên ghế phẳng, mắt thẳng dưới thanh đòn; bàn chân đặt chắc xuống sàn.',
      'Khép hai bả vai xuống và ra sau (retract & depress), tạo độ võng nhẹ tự nhiên ở lưng dưới.',
      'Nắm thanh đòn rộng hơn vai khoảng 1.5 lần, cổ tay thẳng trục với cẳng tay.'
    ],
    execution: [
      'Nhấc thanh ra khỏi giá, giữ ổn định ngay trên khớp vai.',
      'Hít sâu gồng core, hạ thanh có kiểm soát (2-3 giây) về ngang đường chân ngực (dưới núm vú), cùi chỏ chếch 45-60 độ so với thân.',
      'Chạm nhẹ ngực (không bật nảy) rồi đạp gót và đẩy thanh chếch nhẹ lên phía trên vai, thở ra ở 1/3 đoạn cuối.'
    ],
    mistakes: [
      'Banh cùi chỏ 90 độ ngang vai gây kẹt khớp vai trước.',
      'Nhấc mông khỏi ghế hoặc đập thanh bật nảy lên khỏi xương ức.',
      'Thả lỏng bả vai khi đẩy lên đỉnh khiến vai trước gánh thay ngực.'
    ],
    progressionTip: 'Khi đẩy đủ số rep cao nhất ở cả 4 set với RIR 1-2, tăng thêm 2.5 kg tổng tạ.'
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    viName: 'Đẩy ngực trên tạ đơn (ghế 30°)',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 3,
    repRange: '8-12',
    rpeTarget: '8-9',
    restSec: 120,
    poseType: 'press',
    setup: [
      'Chỉnh ghế dốc 30 độ (không nên dốc 45-60 độ vì vai trước sẽ cướp lực).',
      'Đặt tạ lên đùi, ngả người ra sau kết hợp đá đùi đưa tạ vào vị trí chuẩn bị.'
    ],
    execution: [
      'Hạ tạ sâu cạnh ngực trên để kéo giãn sợi cơ ngực đòn, cùi chỏ khép góc 45 độ.',
      'Đẩy hai quả tạ hội tụ nhẹ vào trục giữa ngực trên (không đập tạ vào nhau), giữ căng cơ ở đỉnh 0.5 giây.'
    ],
    mistakes: [
      'Ghế quá dốc biến bài tập thành đẩy vai trước.',
      'Khóa cứng khớp khuỷu tay hoặc ngửa cổ quá mức.'
    ],
    progressionTip: 'Ưu tiên giữ 2 giây hạ tạ trước khi tăng mỗi bên +2 kg.'
  },
  {
    id: 'cable-chest-fly',
    name: 'Cable Chest Fly',
    viName: 'Ép ngực dây cáp',
    primaryMuscle: 'chest',
    secondaryMuscles: ['shoulders'],
    equipment: 'cable',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 3,
    repRange: '12-15',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'fly',
    setup: [
      'Chỉnh ròng rọc ngang vai, bước chân trước chân sau để giữ thăng bằng thân người.',
      'Giữ khuỷu tay hơi cong cố định khoảng 15-20 độ suốt cả bài.'
    ],
    execution: [
      'Mở tay rộng theo vòng cung cho tới khi ngực căng sâu ngang thân.',
      'Siết cơ ngực ép hai tay khép lại trước ngực như đang ôm một thân cây lớn, giữ 1 giây tại đỉnh.'
    ],
    mistakes: [
      'Gập duỗi khuỷu tay biến bài ép (fly) thành đẩy (press).',
      'Dùng quá nặng khiến người lao về trước bằng đà lưng.'
    ],
    progressionTip: 'Tăng rep lên 15 sạch kỹ thuật hoặc giữ nhịp siết đỉnh 1.5 giây trước khi lên mức cáp.'
  },
  {
    id: 'push-up',
    name: 'Push-Up',
    viName: 'Hít đất chuẩn kỹ thuật',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders', 'core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 3,
    repRange: '10-20',
    rpeTarget: '8-9',
    restSec: 90,
    poseType: 'pushup',
    setup: [
      'Chống tay rộng hơn vai một chút, ngón tay xòe bám sàn.',
      'Siết mông và bụng giữ đầu-lưng-gót thành một đường thẳng.'
    ],
    execution: [
      'Hạ ngực xuống sát sàn, cùi chỏ khép góc 45 độ hướng chéo về sau.',
      'Đẩy mạnh sàn ra xa đến khi thẳng tay hoàn toàn nhưng không khóa giật khớp.'
    ],
    mistakes: [
      'Võng lưng dưới hoặc nhổng mông quá cao.',
      'Chỉ hạ nửa biên độ.'
    ],
    progressionTip: 'Nếu đạt >20 rep dễ dàng, kê chân cao (Decline) hoặc đeo balo tạ.'
  },
  {
    id: 'chest-dip',
    name: 'Parallel Bar Dip (Chest Focus)',
    viName: 'Xà kép nghiêng ngực',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    pattern: 'push',
    defaultSets: 3,
    repRange: '8-12',
    rpeTarget: '8-9',
    restSec: 120,
    poseType: 'dip',
    setup: [
      'Nắm chắc hai thanh xà kép, đẩy vai xuống xa tai.',
      'Nghiêng thân người về trước khoảng 20-30 độ, co nhẹ gối ra sau.'
    ],
    execution: [
      'Hạ người từ từ đến khi khớp vai thấp hơn nhẹ hoặc ngang khuỷu tay (khoảng 90 độ).',
      'Đẩy người lên mạnh mẽ giữ nguyên góc nghiêng để ngực dưới chịu lực chính.'
    ],
    mistakes: [
      'Thả sụp vai lên gần tai dễ chấn thương khớp vai.',
      'Đung đưa chân lấy đà.'
    ],
    progressionTip: 'Khi làm được 3x12 sạch, treo thêm bánh tạ 5-10 kg vào đai.'
  },
  {
    id: 'pull-up',
    name: 'Pull-Up',
    viName: 'Kéo xà đơn rộng tay',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'shoulders', 'core'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    pattern: 'pull',
    defaultSets: 4,
    repRange: '6-12',
    rpeTarget: '8-9',
    restSec: 150,
    poseType: 'pull',
    setup: [
      'Treo người trên xà, tay nắm sấp rộng hơn vai khoảng 1.3-1.5 lần.',
      'Kéo nhẹ bả vai xuống (scapular depression) trước khi gập khuỷu tay.'
    ],
    execution: [
      'Tưởng tượng kéo hai cùi chỏ xuống về phía hông để đưa ngực trên chạm gần xà.',
      'Hạ người xuống hết biên độ có kiểm soát 2 giây, không thả rơi tự do.'
    ],
    mistakes: [
      'Rướn cằm hất cổ lên trên xà khi ngực vẫn còn ở dưới.',
      'Đánh võng chân kipping để ăn gian.'
    ],
    progressionTip: 'Chưa đủ sức kéo thì dùng dây kháng lực hỗ trợ hoặc tập hạ chậm 4 giây (eccentric).'
  },
  {
    id: 'lat-pulldown',
    name: 'Wide-Grip Lat Pulldown',
    viName: 'Kéo cáp xô trên máy',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps'],
    equipment: 'cable',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '10-12',
    rpeTarget: '8-9',
    restSec: 90,
    poseType: 'pull',
    setup: [
      'Khóa chắc đùi dưới đệm gối, nắm thanh ngang rộng vừa phải.',
      'Ngả lưng nhẹ ra sau 10-15 độ, ưỡn ngực.'
    ],
    execution: [
      'Kéo thanh xuống vùng xương quai xanh / ngực trên bằng cách ép cùi chỏ xuống sườn.',
      'Nhả thanh lên từ từ cho cơ xô giãn căng hết cỡ ở đỉnh.'
    ],
    mistakes: [
      'Ngả lưng 45 độ kéo bằng quán tính lưng dưới.',
      'Cuộn vai về trước khi kéo xuống hết biên độ.'
    ],
    progressionTip: 'Giữ thân ổn định; khi đạt 3x12 mượt mới tăng 1 nấc tạ.'
  },
  {
    id: 'barbell-bent-over-row',
    name: 'Barbell Bent-Over Row',
    viName: 'Gập người kéo thanh đòn',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'hamstrings', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    pattern: 'pull',
    defaultSets: 4,
    repRange: '6-10',
    rpeTarget: '8-9',
    restSec: 120,
    poseType: 'row',
    setup: [
      'Đứng chân rộng bằng vai, đẩy hông ra sau (hip hinge) cho thân người nghiêng 45 độ, lưng giữ phẳng tuyệt đối.',
      'Nắm thanh rộng hơn vai một chút.'
    ],
    execution: [
      'Kéo thanh hướng về vùng rốn/bụng dưới, ép chặt hai bả vai vào nhau ở đỉnh 0.5 giây.',
      'Hạ thanh chậm xuống thẳng tay dưới vai nhưng vẫn giữ căng lưng.'
    ],
    mistakes: [
      'Cong lưng dưới khi mệt.',
      'Nhổm người đứng dậy giật tạ bằng lực hông.'
    ],
    progressionTip: 'Quay video góc ngang kiểm tra lưng phẳng trước khi lên mức tạ nặng.'
  },
  {
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    viName: 'Ngồi kéo cáp lưng giữa',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'shoulders'],
    equipment: 'cable',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '10-12',
    rpeTarget: '8-9',
    restSec: 90,
    poseType: 'row',
    setup: [
      'Đặt bàn chân lên bàn đạp, gối hơi chùng, ngồi thẳng lưng.',
      'Nắm tay cầm chữ V, để vai mở nhẹ về trước ở vị trí bắt đầu.'
    ],
    execution: [
      'Kéo tay cầm về bụng dưới đồng thời khép bả vai chặt về sau, giữ ngực mở.',
      'Duỗi tay kiểm soát về trước nhưng không gù lưng dưới.'
    ],
    mistakes: [
      'Lắc thân trước sau quá mạnh để lấy đà.',
      'Nhún cầu vai lên gần tai khi kéo.'
    ],
    progressionTip: 'Tập trung giữ 1 giây ở điểm siết sát bụng trước khi nâng tạ.'
  },
  {
    id: 'one-arm-dumbbell-row',
    name: 'One-Arm Dumbbell Row',
    viName: 'Kéo tạ đơn một tay',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'core'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '10-12',
    rpeTarget: '8-9',
    restSec: 90,
    poseType: 'row',
    setup: [
      'Một tay và một gối tựa lên ghế phẳng (hoặc tay tựa khung tạ với chân bước rộng), giữ lưng song song sàn.',
      'Tay cầm tạ buông thẳng để kéo giãn cơ xô.'
    ],
    execution: [
      'Kéo cùi chỏ vòng nhẹ về phía hông (không kéo thẳng đứng lên vai).',
      'Hạ chậm để xô duỗi hết cỡ trước khi lặp lại.'
    ],
    mistakes: [
      'Xoay vặn cột sống quá nhiều khi kéo.',
      'Kéo bằng cẳng tay thay vì đưa cùi chỏ về sau.'
    ],
    progressionTip: 'Tập bên yếu trước và khớp số rep của bên mạnh theo bên yếu.'
  },
  {
    id: 'face-pull',
    name: 'Cable Face Pull',
    viName: 'Kéo dây thừng về mặt (vai sau & lưng trên)',
    primaryMuscle: 'back',
    secondaryMuscles: ['shoulders'],
    equipment: 'cable',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '15-20',
    rpeTarget: '8',
    restSec: 60,
    poseType: 'pull',
    setup: [
      'Chỉnh ròng rọc ngang trán, dùng dây thừng đôi.',
      'Nắm ngón cái hướng về phía mình để xoay ngoài khớp vai tự nhiên.'
    ],
    execution: [
      'Kéo dây hướng về ngang trán/tai đồng thời tách hai đầu dây ra hai bên, tạo tư thế double biceps.',
      'Giữ 1 giây rồi trả tạ chậm.'
    ],
    mistakes: [
      'Chọn tạ quá nặng khiến lưng ngả sau.',
      'Kéo về cổ/ngực mà không tách dây.'
    ],
    progressionTip: 'Đây là bài sức khỏe khớp vai — ưu tiên kiểm soát sạch 15-20 rep.'
  },
  {
    id: 'overhead-barbell-press',
    name: 'Standing Overhead Press (OHP)',
    viName: 'Đẩy vai đứng thanh đòn',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    pattern: 'push',
    defaultSets: 4,
    repRange: '6-8',
    rpeTarget: '8-9',
    restSec: 150,
    poseType: 'overhead',
    setup: [
      'Đứng chân rộng bằng vai, siết chặt mông và bụng như đang plank đứng.',
      'Nắm thanh rộng hơn vai một chút, cùi chỏ đặt hơi ra trước thanh.'
    ],
    execution: [
      'Đẩy thanh thẳng lên qua đầu (hơi né cằm ra sau khi thanh đi qua rồi đưa đầu nhẹ về trước khi thanh qua đỉnh).',
      'Hạ thanh kiểm soát chạm nhẹ xương quai xanh.'
    ],
    mistakes: [
      'Ưỡn cong lưng dưới để bù cho vai yếu.',
      'Nhún chân lấy đà (biến thành Push Press).'
    ],
    progressionTip: 'Tăng nhỏ 1.25-2.5 kg mỗi khi đạt đủ 4x8 ổn định.'
  },
  {
    id: 'dumbbell-shoulder-press',
    name: 'Seated Dumbbell Shoulder Press',
    viName: 'Ngồi đẩy vai tạ đơn',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 3,
    repRange: '8-12',
    rpeTarget: '8-9',
    restSec: 120,
    poseType: 'overhead',
    setup: [
      'Ngồi tựa ghế dựng gần thẳng (75-85 độ), chân đạp chắc sàn.',
      'Giữ cùi chỏ chếch nhẹ 20-30 độ về trước mặt phẳng thân (scapular plane) cho an toàn khớp vai.'
    ],
    execution: [
      'Đẩy tạ thẳng lên cao nhưng không va vào nhau.',
      'Hạ chậm xuống ngang tai/vai trước khi đẩy tiếp.'
    ],
    mistakes: [
      'Banh ngang khuỷu tay hoàn toàn gây áp lực khớp vai.',
      'Hạ nửa vời không xuống ngang tai.'
    ],
    progressionTip: 'Giữ lưng áp sát đệm ghế suốt cả set trước khi tăng tạ.'
  },
  {
    id: 'dumbbell-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    viName: 'Bay vai ngang tạ đơn',
    primaryMuscle: 'shoulders',
    secondaryMuscles: [],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 4,
    repRange: '12-20',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'fly',
    setup: [
      'Đứng thẳng hoặc hơi đổ người về trước 10 độ, cầm tạ nhẹ bên hông.',
      'Giữ khuỷu tay hơi cong nhẹ cố định.'
    ],
    execution: [
      'Nâng tay sang hai bên hơi chếch về trước 20 độ theo đường vươn ra xa tường, tới ngang vai thì dừng.',
      'Hạ xuống chậm 2 giây, không thả rơi vào đùi.'
    ],
    mistakes: [
      'Nhún cầu vai (traps) lên trước khi nâng tay.',
      'Vung hông quăng tạ quá nặng.'
    ],
    progressionTip: 'Vai giữa đáp ứng cực tốt với rep cao (15-20) và thời gian dưới áp lực.'
  },
  {
    id: 'reverse-pec-deck',
    name: 'Reverse Pec Deck / Rear Delt Fly',
    viName: 'Ép vai sau trên máy',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['back'],
    equipment: 'machine',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '12-15',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'fly',
    setup: [
      'Ngồi úp ngực vào đệm máy, chỉnh ghế sao cho tay cầm ngang vai.',
      'Khóa nhẹ bả vai không để lưng trên gánh hết.'
    ],
    execution: [
      'Quét hai tay vòng cung ra sau cho tới khi thẳng hàng thân, tập trung đẩy mu bàn tay ra xa.',
      'Trả tạ có kiểm soát không để tạ chạm kêu cạch.'
    ],
    mistakes: [
      'Ép bả vai quá sâu biến bài thành tập lưng giữa thay vì vai sau.'
    ],
    progressionTip: 'Giữ nhịp chậm, ưu tiên cảm nhận vùng sau khớp vai.'
  },
  {
    id: 'barbell-bicep-curl',
    name: 'EZ-Bar / Barbell Bicep Curl',
    viName: 'Cuốn tay trước thanh đòn / thanh EZ',
    primaryMuscle: 'biceps',
    secondaryMuscles: [],
    equipment: 'barbell',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '8-12',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'curl',
    setup: [
      'Đứng thẳng, hai khuỷu tay khép sát bên sườn làm bản lề cố định.',
      'Nắm thanh ngửa tay rộng bằng vai.'
    ],
    execution: [
      'Cuốn thanh lên ngang ngực trên bằng lực co bắp tay trước, không đưa khuỷu tay ra trước quá nhiều.',
      'Hạ chậm 2-3 giây xuống gần thẳng tay.'
    ],
    mistakes: [
      'Đung đưa lưng dưới để hất thanh lên.',
      'Không duỗi hết ở dưới làm hụt nửa biên độ.'
    ],
    progressionTip: 'Khi vượt 3x12 mà khuỷu tay vẫn ghim sát sườn, tăng thêm 2.5 kg.'
  },
  {
    id: 'incline-dumbbell-curl',
    name: 'Incline Dumbbell Curl',
    viName: 'Ngồi ghế dốc cuốn tay trước',
    primaryMuscle: 'biceps',
    secondaryMuscles: [],
    equipment: 'dumbbell',
    difficulty: 'intermediate',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '10-12',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'curl',
    setup: [
      'Chỉnh ghế dốc 45-60 độ, ngồi áp lưng sát ghế để hai cánh tay thả thõng sau thân người.'
    ],
    execution: [
      'Giữ cánh tay trên cố định phía sau thân, cuốn tạ lên siết chặt tay trước.',
      'Hạ hết xuống cho đầu dài bắp tay trước giãn căng hoàn toàn.'
    ],
    mistakes: [
      'Đẩy khuỷu tay ra trước khi thấy nặng.'
    ],
    progressionTip: 'Bài kéo giãn cực tốt — luôn giữ tạ vừa sức để trọn biên độ.'
  },
  {
    id: 'hammer-curl',
    name: 'Dumbbell Hammer Curl',
    viName: 'Cuốn tạ kiểu búa (tay trước & cẳng tay)',
    primaryMuscle: 'biceps',
    secondaryMuscles: [],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'pull',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'curl',
    setup: [
      'Đứng thẳng, hai lòng bàn tay hướng vào nhau (neutral grip) suốt bài tập.'
    ],
    execution: [
      'Cuốn tạ lên hướng về phía vai trước, siết đỉnh 0.5 giây rồi hạ chậm.'
    ],
    mistakes: [
      'Vung tạ bằng vai trước hoặc đung đưa thân.'
    ],
    progressionTip: 'Tăng rep hoặc giữ hạ chậm 2 giây.'
  },
  {
    id: 'cable-tricep-pushdown',
    name: 'Cable Tricep Pushdown',
    viName: 'Đẩy cáp tay sau',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    equipment: 'cable',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'pushdown',
    setup: [
      'Đứng trước trụ cáp cao, hơi đổ người về trước 10 độ, ép chặt hai khuỷu tay vào sườn.'
    ],
    execution: [
      'Duỗi thẳng cẳng tay xuống hết biên độ bằng tay sau, tách nhẹ hai đầu dây ở đáy để siết tối đa.',
      'Gập tay lên ngang khoảng ngực trên mà không để khuỷu tay trôi lên theo.'
    ],
    mistakes: [
      'Dùng trọng lượng cơ thể đè lên tay cầm thay vì dùng tay sau.',
      'Khuỷu tay bung ra hai bên hoặc trượt ra sau.'
    ],
    progressionTip: 'Khóa vị trí khuỷu tay như bản lề trước khi tăng mức tạ.'
  },
  {
    id: 'overhead-tricep-extension',
    name: 'Overhead Cable / Dumbbell Tricep Extension',
    viName: 'Duỗi tay sau qua đầu',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    equipment: 'cable',
    difficulty: 'intermediate',
    pattern: 'push',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'overhead',
    setup: [
      'Quay lưng lại máy cáp (hoặc cầm 1 tạ đơn qua đầu), giữ bắp tay chếch lên cạnh tai.'
    ],
    execution: [
      'Gập sâu cùi chỏ để kéo giãn tối đa đầu dài tay sau phía sau đầu.',
      'Duỗi thẳng cánh tay ra trước/lên trên theo hướng cáp.'
    ],
    mistakes: [
      'Banh khuỷu tay rộng ra hai bên.',
      'Võng lưng dưới để chịu lực.'
    ],
    progressionTip: 'Giãn sâu ở đáy 1 giây mang lại kích thích phát triển đầu dài vượt trội.'
  },
  {
    id: 'barbell-back-squat',
    name: 'Barbell Back Squat',
    viName: 'Squat gánh thanh đòn sau lưng',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'hamstrings', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    pattern: 'squat',
    defaultSets: 4,
    repRange: '5-8',
    rpeTarget: '7.5-9',
    restSec: 180,
    poseType: 'squat',
    setup: [
      'Đặt thanh đòn lên cầu vai trên/giữa (không tì lên đốt sống cổ).',
      'Chân rộng bằng vai hoặc hơn chút, mũi chân mở 15-30 độ.',
      'Hít một hơi sâu vào bụng (bracing 360°) trước mỗi rep.'
    ],
    execution: [
      'Mở gối theo hướng mũi chân đồng thời gập hông hạ người xuống tới khi đùi song song hoặc thấp hơn mặt sàn.',
      'Đạp đều cả bàn chân (3 điểm: ngón cái, ngón út, gót) đứng thẳng dậy, giữ ngực mở.'
    ],
    mistakes: [
      'Hai gối sập chụm vào trong (knee valgus) khi đạp lên.',
      'Nhấc gót chân hoặc cụp lưng dưới sâu ở đáy (butt wink nặng).'
    ],
    progressionTip: 'Mỗi tuần thêm 2.5 kg nếu biên độ đạt song song sạch kỹ thuật.'
  },
  {
    id: 'leg-press',
    name: '45° Leg Press',
    viName: 'Đạp đùi trên máy 45 độ',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes'],
    equipment: 'machine',
    difficulty: 'beginner',
    pattern: 'squat',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8-9.5',
    restSec: 120,
    poseType: 'squat',
    setup: [
      'Lưng dưới và mông dán chặt vào đệm ghế; đặt bàn chân rộng bằng vai ở nửa dưới bàn đạp để nhấn mạnh đùi trước.'
    ],
    execution: [
      'Hạ bàn đạp sâu tối đa nhưng KHÔNG để mông nhấc cong khỏi ghế.',
      'Đạp mạnh lên gần thẳng chân nhưng KHÔNG khóa giật khớp gối ở đỉnh.'
    ],
    mistakes: [
      'Khóa cứng khớp gối ở đỉnh.',
      'Hạ quá sâu làm cuộn lưng dưới khỏi đệm.'
    ],
    progressionTip: 'Độ sâu kiểm soát tốt quan trọng hơn chất thêm nhiều bánh tạ nửa biên độ.'
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    viName: 'Squat một chân kê ghế sau',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'core'],
    equipment: 'dumbbell',
    difficulty: 'intermediate',
    pattern: 'squat',
    defaultSets: 3,
    repRange: '8-12',
    rpeTarget: '8-9',
    restSec: 90,
    poseType: 'squat',
    setup: [
      'Đặt mu bàn chân sau lên ghế thấp, chân trước bước đủ xa để cẳng chân gần vuông góc hoặc gối hơi qua mũi chân khi xuống.'
    ],
    execution: [
      'Hạ thẳng hông xuống và hơi ra sau cho đùi trước song song sàn (hơi đổ người 15° nếu muốn nhấn thêm mông).',
      'Đạp mạnh qua chân trước đứng lên.'
    ],
    mistakes: [
      'Đứng hai chân trên một đường thẳng dễ mất thăng bằng.',
      'Đẩy lực chủ yếu bằng chân sau.'
    ],
    progressionTip: 'Tập chân yếu trước, giữ cùng số rep cho chân còn lại.'
  },
  {
    id: 'leg-extension',
    name: 'Seated Leg Extension',
    viName: 'Đá đùi trước trên máy',
    primaryMuscle: 'quads',
    secondaryMuscles: [],
    equipment: 'machine',
    difficulty: 'beginner',
    pattern: 'squat',
    defaultSets: 3,
    repRange: '12-15',
    rpeTarget: '8.5-10',
    restSec: 60,
    poseType: 'squat',
    setup: [
      'Chỉnh trục xoay máy trùng với khớp gối, đệm cổ chân đặt ngay trên mu bàn chân.'
    ],
    execution: [
      'Đá thẳng chân lên siết cơ đùi trước 1 giây ở đỉnh.',
      'Hạ xuống chậm 2 giây giữ căng cơ.'
    ],
    mistakes: [
      'Nhấc mông khỏi ghế khi đá tạ nặng.'
    ],
    progressionTip: 'Bài cô lập an toàn để đẩy sát ngưỡng thất bại (RPE 9-10).'
  },
  {
    id: 'romanian-deadlift',
    name: 'Barbell Romanian Deadlift (RDL)',
    viName: 'Romanian Deadlift (đùi sau & mông)',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['glutes', 'back', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    pattern: 'hinge',
    defaultSets: 4,
    repRange: '6-10',
    rpeTarget: '8-9',
    restSec: 150,
    poseType: 'hinge',
    setup: [
      'Đứng thẳng cầm thanh đòn trước đùi, chân rộng bằng hông, gối hơi mở nhẹ khoảng 10-15 độ cố định.',
      'Khóa chặt bả vai và gồng bụng giữ lưng phẳng.'
    ],
    execution: [
      'Đẩy hông thẳng ra phía sau (như đang đóng cửa xe bằng mông) trong khi thanh trượt sát đùi xuống ngang dưới gối/giữa ống đồng.',
      'Ngay khi thấy đùi sau căng tối đa và hông không lùi thêm được nữa, siết mông đẩy hông tiến về trước đứng dậy.'
    ],
    mistakes: [
      'Cúi gập lưng xuống sâu cố chạm sàn làm cong cột sống.',
      'Gập gối quá nhiều biến thành squat.'
    ],
    progressionTip: 'Chỉ hạ thanh đến điểm hông dừng lùi — đó là biên độ thật của bạn.'
  },
  {
    id: 'lying-leg-curl',
    name: 'Lying / Seated Leg Curl',
    viName: 'Cuốn đùi sau trên máy',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['calves'],
    equipment: 'machine',
    difficulty: 'beginner',
    pattern: 'hinge',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'hinge',
    setup: [
      'Chỉnh khớp gối trùng trục máy, ép chặt hông xuống đệm không để nhổng mông.'
    ],
    execution: [
      'Cuốn gót chân về phía mông hết biên độ, giữ 0.5 giây rồi thả duỗi chậm 2-3 giây.'
    ],
    mistakes: [
      'Nhổng mông lên khỏi ghế khi tạ nặng.'
    ],
    progressionTip: 'Giữ nhịp thả chậm — đùi sau phản hồi mạnh với phần hạ tạ.'
  },
  {
    id: 'barbell-hip-thrust',
    name: 'Barbell Hip Thrust',
    viName: 'Đẩy hông thanh đòn (Glutes)',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['hamstrings', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    pattern: 'hinge',
    defaultSets: 4,
    repRange: '8-12',
    rpeTarget: '8.5-9.5',
    restSec: 120,
    poseType: 'hinge',
    setup: [
      'Tựa phần dưới xương bả vai lên cạnh ghế vững, dùng đệm mút lót thanh đòn ngang nếp gấp hông.',
      'Đặt bàn chân sao cho khi đẩy hông lên đỉnh, cẳng chân vuông góc 90 độ với sàn.'
    ],
    execution: [
      'Nhìn về trước (giữ cằm hơi thu về cổ), đạp gót đẩy hông lên tạo đường thẳng vai-hông-gối và siết chặt mông 1 giây.',
      'Hạ hông kiểm soát, không ưỡn lưng dưới.'
    ],
    mistakes: [
      'Ngửa cổ ra sau làm võng lưng thắt lưng.',
      'Đặt chân quá xa hoặc quá gần.'
    ],
    progressionTip: 'Giữ 1 giây khóa hông siết mông ở đỉnh mỗi rep trước khi tăng tạ.'
  },
  {
    id: 'standing-calf-raise',
    name: 'Standing Calf Raise',
    viName: 'Nhón bắp chân đứng',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    equipment: 'machine',
    difficulty: 'beginner',
    pattern: 'squat',
    defaultSets: 4,
    repRange: '12-20',
    rpeTarget: '8.5-10',
    restSec: 60,
    poseType: 'squat',
    setup: [
      'Đặt ức bàn chân lên bục, gối thẳng nhẹ (không khóa cứng).'
    ],
    execution: [
      'Hạ gót chân xuống sâu tối đa và giữ 1-2 giây ở đáy để triệt tiêu độ đàn hồi gân gót.',
      'Nhón mạnh lên cao hết cỡ siết 1 giây ở đỉnh.'
    ],
    mistakes: [
      'Nhún nảy liên tục tốc độ cao dùng lực bật của gân Achilles.'
    ],
    progressionTip: 'Dừng 1.5 giây ở đáy giúp bắp chân phát triển gấp đôi so với nhún nhanh.'
  },
  {
    id: 'hanging-leg-raise',
    name: 'Hanging Leg / Knee Raise',
    viName: 'Treo xà nâng gối / chân gập bụng',
    primaryMuscle: 'core',
    secondaryMuscles: [],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    pattern: 'core',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'pull',
    setup: [
      'Treo người trên xà đơn (hoặc tựa khung nâng chân), giữ thân không đung đưa.'
    ],
    execution: [
      'Không chỉ nâng đùi — hãy CUỘN xương chậu (posterior pelvic tilt) hướng rốn về phía ngực.',
      'Hạ xuống chậm không đánh võng người.'
    ],
    mistakes: [
      'Chỉ nâng chân tới 90 độ rồi hạ xuống thì mới chỉ tập cơ gập hông (hip flexors), chưa vào cơ bụng.'
    ],
    progressionTip: 'Bắt đầu với nâng gối cuộn hông; khi dễ làm 3x15 thì duỗi thẳng chân.'
  },
  {
    id: 'cable-crunch',
    name: 'Kneeling Cable Crunch',
    viName: 'Quỳ kéo cáp gập bụng',
    primaryMuscle: 'core',
    secondaryMuscles: [],
    equipment: 'cable',
    difficulty: 'beginner',
    pattern: 'core',
    defaultSets: 3,
    repRange: '12-15',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'core',
    setup: [
      'Quỳ gối trước máy cáp cao, giữ hai đầu dây thừng sát hai bên thái dương/trán.',
      'Giữ hông cố định một chỗ suốt cả bài.'
    ],
    execution: [
      'Thở mạnh hết hơi, cuộn tròn cột sống đưa cùi chỏ hướng xuống về phía đùi (bụng siết cứng).',
      'Mở lưng lên từ từ đến khi bụng căng nhẹ.'
    ],
    mistakes: [
      'Ngồi thụp mông về gót chân để kéo tạ xuống bằng trọng lượng thân.'
    ],
    progressionTip: 'Cơ bụng tăng kích thước tốt nhất khi tập có tạ tịnh tiến như mọi nhóm cơ khác.'
  },
  {
    id: 'plank',
    name: 'RKC / Front Plank',
    viName: 'Plank siết toàn thân',
    primaryMuscle: 'core',
    secondaryMuscles: ['shoulders', 'glutes'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    pattern: 'core',
    defaultSets: 3,
    repRange: '45-60s',
    rpeTarget: '8',
    restSec: 60,
    poseType: 'pushup',
    setup: [
      'Chống khuỷu tay thẳng dưới vai, hai bàn chân khép hoặc rộng bằng hông.'
    ],
    execution: [
      'Cuộn nhẹ xương chậu, siết chặt mông, đùi và kéo khuỷu tay tĩnh về phía mũi chân để tạo lực căng toàn bộ core.',
      'Thở đều nông nhưng giữ bụng cứng chắc.'
    ],
    mistakes: [
      'Võng lưng thắt lưng hoặc nhổng mông quá cao.'
    ],
    progressionTip: 'Siết chủ động mạnh 30-45s hiệu quả hơn nằm lì 3 phút mất form.'
  },
  {
    id: 'dumbbell-rdl',
    name: 'Dumbbell Romanian Deadlift',
    viName: 'Romanian Deadlift với tạ đơn',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['glutes', 'back', 'core'],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'hinge',
    defaultSets: 3,
    repRange: '8-12',
    rpeTarget: '8-9',
    restSec: 120,
    poseType: 'hinge',
    setup: [
      'Đứng chân rộng bằng hông, hai tay cầm cặp tạ đơn sát trước đùi, khép nhẹ bả vai.'
    ],
    execution: [
      'Đẩy hông thẳng ra sau, giữ gối chùng nhẹ cố định và tạ trượt sát mặt trước đùi/ống đồng.',
      'Khi đùi sau căng hết biên độ và hông dừng lùi, siết mông đẩy hông đứng thẳng lại.'
    ],
    mistakes: [
      'Cúi gập lưng dưới để cố chạm tạ xuống sàn.'
    ],
    progressionTip: 'Tăng rep lên 12 sạch form hoặc hạ chậm 3 giây trước khi đổi cặp tạ nặng hơn.'
  },
  {
    id: 'dumbbell-tricep-extension',
    name: 'Seated Dumbbell Overhead Tricep Extension',
    viName: 'Ngồi duỗi tay sau qua đầu tạ đơn',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    equipment: 'dumbbell',
    difficulty: 'beginner',
    pattern: 'push',
    defaultSets: 3,
    repRange: '10-15',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'overhead',
    setup: [
      'Ngồi thẳng lưng, hai tay đan ôm mặt trên của một quả tạ đơn đưa thẳng qua đầu.'
    ],
    execution: [
      'Giữ hai cùi chỏ hướng về trước và khép sát cạnh đầu, gập sâu xuống sau gáy.',
      'Duỗi thẳng tay lên đỉnh siết cơ tay sau.'
    ],
    mistakes: [
      'Mở banh khuỷu tay sang ngang hoặc võng lưng dưới.'
    ],
    progressionTip: 'Giữ căng cơ 1 giây ở điểm sâu sau gáy trước khi đẩy lên.'
  },
  {
    id: 'bodyweight-split-squat',
    name: 'Bodyweight Bulgarian / Split Squat',
    viName: 'Split Squat trọng lượng cơ thể',
    primaryMuscle: 'quads',
    secondaryMuscles: ['glutes', 'core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    pattern: 'squat',
    defaultSets: 4,
    repRange: '12-20',
    rpeTarget: '8.5-9.5',
    restSec: 75,
    poseType: 'squat',
    setup: [
      'Bước dài một chân ra trước, chân sau tựa mũi chân xuống sàn hoặc kê lên ghế/bậc thềm.'
    ],
    execution: [
      'Hạ trọng tâm thẳng xuống kiểm soát 2-3 giây cho đến khi đùi trước song song sàn.',
      'Đạp mạnh bàn chân trước đứng dậy.'
    ],
    mistakes: [
      'Sập gối chân trước vào trong hoặc nhấc gót chân trước.'
    ],
    progressionTip: 'Tăng lên 20 rep mỗi chân hoặc tạm dừng 2 giây ở điểm thấp nhất.'
  },
  {
    id: 'single-leg-glute-bridge',
    name: 'Single-Leg Glute Bridge',
    viName: 'Đẩy hông một chân (Glutes & Đùi sau)',
    primaryMuscle: 'glutes',
    secondaryMuscles: ['hamstrings', 'core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    pattern: 'hinge',
    defaultSets: 3,
    repRange: '12-18',
    rpeTarget: '8.5-9.5',
    restSec: 60,
    poseType: 'hinge',
    setup: [
      'Nằm ngửa co một chân đặt bàn chân chắc xuống sàn gần mông, chân còn lại duỗi hoặc co giữ trên không.'
    ],
    execution: [
      'Đạp gót chân trụ nâng hông lên thẳng hàng vai-hông-gối, siết chặt mông 1.5 giây ở đỉnh.',
      'Hạ chậm gần chạm sàn rồi lặp lại.'
    ],
    mistakes: [
      'Ưỡn cong lưng dưới để nâng hông cao hơn thay vì dùng mông.'
    ],
    progressionTip: 'Kê vai lên mép ghế để tăng biên độ chuyển động.'
  },
  {
    id: 'single-leg-calf-raise',
    name: 'Single-Leg Standing Calf Raise',
    viName: 'Nhón bắp chân một chân trên bậc',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    pattern: 'squat',
    defaultSets: 4,
    repRange: '15-25',
    rpeTarget: '8.5-10',
    restSec: 45,
    poseType: 'squat',
    setup: [
      'Đứng ức bàn chân lên mép bậc thang, một tay vịn nhẹ tường để giữ thăng bằng.'
    ],
    execution: [
      'Hạ gót chân sâu hết cỡ giữ 1.5 giây ở đáy, sau đó nhón cao tối đa và siết 1 giây ở đỉnh.'
    ],
    mistakes: [
      'Nhún nảy liên tục không dừng ở đáy.'
    ],
    progressionTip: 'Chậm nhịp hạ 2 giây giúp bắp chân mỏi sâu dù không cần máy.'
  }
];
