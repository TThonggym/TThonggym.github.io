/**
 * Detailed biomechanical telemetry for all 36 exercises:
 * tempo (eccentric-pause-concentric-top), breathing cues,
 * camera angle, concrete mistake fixes, substitute exercise IDs,
 * and dedicated kinematic animation keys for the 60fps Canvas player.
 */
export const EXERCISE_DETAILS = {
  'barbell-bench-press': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ có kiểm soát · 1s chạm nhẹ ngực · 1s đẩy bùng nổ',
    breathing: 'Hít sâu nín giữ áp lực ổ bụng (Valsalva) trước khi hạ thanh; thở ra qua 1/3 đoạn đẩy cuối.',
    cameraAngle: 'Góc ngang bên hông (kiểm tra quỹ đạo chữ J)',
    animationKey: 'bench_press',
    fixes: [
      'Khép khuỷu tay 45–60° về phía hông thay vì banh ngang 90°.',
      'Đạp gót giữ mông dính chặt mặt ghế suốt cả set.',
      'Kéo bả vai xuống và ra sau như đang "kẹp bút" ở lưng trên.'
    ],
    alternatives: ['incline-dumbbell-press', 'push-up', 'chest-dip'],
  },
  'incline-dumbbell-press': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ sâu giãn ngực trên · 1s giữ đáy · 1s đẩy hội tụ nhẹ',
    breathing: 'Hít sâu khi hạ tạ cạnh ngực trên, thở ra dứt khoát khi đẩy lên.',
    cameraAngle: 'Góc nghiêng 45° trước mặt',
    animationKey: 'incline_press',
    fixes: [
      'Hạ độ dốc ghế xuống 30° (mức 2 từ nằm phẳng) để vai trước không cướp lực.',
      'Giữ đầu và lưng trên tựa phẳng, không rướn cổ về trước.'
    ],
    alternatives: ['barbell-bench-press', 'cable-chest-fly', 'push-up'],
  },
  'cable-chest-fly': {
    tempo: '2-0-1-1',
    tempoDetail: '2s mở tay giãn ngực · 1s ép vào · 1s siết đỉnh giữa ngực',
    breathing: 'Hít vào khi mở rộng tay, thở mạnh khi ép hai tay chạm gần nhau.',
    cameraAngle: 'Góc chính diện',
    animationKey: 'chest_fly',
    fixes: [
      'Khóa cố định độ cong khuỷu tay ~15–20°, chuyển động chỉ diễn ra ở khớp vai.',
      'Giảm 1–2 nấc tạ nếu thân người bị kéo giật về sau.'
    ],
    alternatives: ['incline-dumbbell-press', 'push-up'],
  },
  'push-up': {
    tempo: '2-1-1-0',
    tempoDetail: '2s hạ ngực sát sàn · 1s giữ · 1s đẩy thẳng',
    breathing: 'Hít vào khi hạ xuống, thở ra khi đẩy thân lên.',
    cameraAngle: 'Góc ngang thân người',
    animationKey: 'pushup',
    fixes: [
      'Siết cứng mông và cơ bụng trước khi hạ xuống để khóa trục lưng thẳng.',
      'Chạm sát ngực xuống cách sàn ~2cm ở mỗi rep.'
    ],
    alternatives: ['barbell-bench-press', 'chest-dip'],
  },
  'chest-dip': {
    tempo: '2-1-1-0',
    tempoDetail: '2s hạ người nghiêng 25° · 1s đáy 90° · 1s đẩy lên',
    breathing: 'Hít vào khi hạ người, thở ra đều khi đẩy lên.',
    cameraAngle: 'Góc ngang bên hông',
    animationKey: 'dip',
    fixes: [
      'Chủ động ấn vai xuống xa tai ở cả điểm cao nhất và thấp nhất.',
      'Bắt chéo cổ chân nhẹ và giữ gối cố định, không đung đưa.'
    ],
    alternatives: ['incline-dumbbell-press', 'push-up', 'cable-tricep-pushdown'],
  },
  'pull-up': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ duỗi hết tay · 1s kéo ngực lên xà · 1s giữ đỉnh',
    breathing: 'Hít vào ở vị trí treo thẳng, thở ra khi kéo ngực lên gần xà.',
    cameraAngle: 'Góc sau lưng / nghiêng 45°',
    animationKey: 'pullup',
    fixes: [
      'Kéo ngực hướng về xà thay vì ngửa cằm rướn cổ qua xà.',
      'Dừng 0.5s ở đáy để triệt tiêu quán tính đung đưa.'
    ],
    alternatives: ['lat-pulldown', 'one-arm-dumbbell-row'],
  },
  'lat-pulldown': {
    tempo: '2-1-1-1',
    tempoDetail: '2s nhả thanh giãn xô · 1s siết đáy chạm ngực trên',
    breathing: 'Thở ra khi kéo thanh xuống xương quai xanh, hít vào khi thả lên.',
    cameraAngle: 'Góc chính diện / nghiêng nhẹ',
    animationKey: 'lat_pulldown',
    fixes: [
      'Chỉ ngả thân nhẹ 10–15°, khóa cố định thân trên.',
      'Dẫn lực bằng hai cùi chỏ kéo xuống hông thay vì bóp chặt cẳng tay.'
    ],
    alternatives: ['pull-up', 'seated-cable-row'],
  },
  'barbell-bent-over-row': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ thanh thẳng tay · 1s kéo sát bụng dưới · 1s ép bả vai',
    breathing: 'Hít sâu gồng core ở dưới, thở ra khi kéo thanh chạm bụng dưới.',
    cameraAngle: 'Góc ngang kiểm tra lưng phẳng',
    animationKey: 'bent_row',
    fixes: [
      'Hạ bớt tạ nếu lưng dưới bắt đầu cong hoặc người đứng thẳng dần lên.',
      'Giữ cổ thẳng hàng cột sống, mắt nhìn chéo xuống sàn phía trước 1.5m.'
    ],
    alternatives: ['seated-cable-row', 'one-arm-dumbbell-row'],
  },
  'seated-cable-row': {
    tempo: '2-0-1-1',
    tempoDetail: '2s duỗi vai mở xô · 1s kéo về rốn · 1s siết lưng giữa',
    breathing: 'Thở ra khi kéo tay cầm về bụng dưới, hít vào khi mở vai về trước.',
    cameraAngle: 'Góc ngang bên hông',
    animationKey: 'seated_row',
    fixes: [
      'Giữ thân gần như thẳng đứng suốt cả set, không ngả ra sau lấy đà.',
      'Hạ cầu vai xuống thấp trước khi kéo để lưng giữa ăn trọn lực.'
    ],
    alternatives: ['barbell-bent-over-row', 'one-arm-dumbbell-row'],
  },
  'one-arm-dumbbell-row': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ kéo giãn xô · 1s kéo cùi chỏ về hông · 1s giữ',
    breathing: 'Hít vào khi hạ tạ thẳng xuống, thở ra khi kéo cùi chỏ ra sau hông.',
    cameraAngle: 'Góc ngang',
    animationKey: 'one_arm_row',
    fixes: [
      'Giữ hai vai song song mặt sàn, hạn chế xoay vặn ngực quá mức.',
      'Hình dung cùi chỏ đi theo đường vòng cung về túi quần sau.'
    ],
    alternatives: ['seated-cable-row', 'lat-pulldown'],
  },
  'face-pull': {
    tempo: '2-0-1-2',
    tempoDetail: '2s trả dây · 1s kéo tách về trán · 2s siết vai sau',
    breathing: 'Thở ra khi kéo tách hai đầu dây về ngang tai, hít vào khi trả về.',
    cameraAngle: 'Góc ngang / trên cao',
    animationKey: 'face_pull',
    fixes: [
      'Giữ tạ vừa sức để thân không bị kéo chúi về trước hay ngả sau.',
      'Kéo ngón cái hướng về sau để mở khớp vai ngoài.'
    ],
    alternatives: ['reverse-pec-deck', 'dumbbell-lateral-raise'],
  },
  'overhead-barbell-press': {
    tempo: '2-1-1-0',
    tempoDetail: '2s hạ chạm quai xanh · 1s dừng · 1s đẩy thẳng qua đầu',
    breathing: 'Hít sâu siết mông-bụng ở đáy, thở ra khi thanh đi qua trán.',
    cameraAngle: 'Góc ngang kiểm tra trục thẳng',
    animationKey: 'overhead_press',
    fixes: [
      'Siết chặt cơ mông và gồng bụng hết cỡ để chống võng lưng dưới.',
      'Chủ động đẩy đầu nhẹ về trước ngay khi thanh vừa vượt qua trán.'
    ],
    alternatives: ['dumbbell-shoulder-press', 'dumbbell-lateral-raise'],
  },
  'dumbbell-shoulder-press': {
    tempo: '2-0-1-0',
    tempoDetail: '2s hạ ngang tai · 1s đẩy thẳng đứng không chạm tạ',
    breathing: 'Hít vào khi hạ tạ xuống ngang tai, thở ra khi đẩy lên đỉnh.',
    cameraAngle: 'Góc nghiêng 30°',
    animationKey: 'overhead_press',
    fixes: [
      'Đưa cùi chỏ chếch nhẹ 20–30° về trước mặt phẳng vai cho êm khớp.',
      'Hạ sâu ít nhất ngang tai trước khi đẩy rep mới.'
    ],
    alternatives: ['overhead-barbell-press', 'dumbbell-lateral-raise'],
  },
  'dumbbell-lateral-raise': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ chậm · 1s vươn sang ngang · 1s giữ ngang vai',
    breathing: 'Thở ra khi nâng tạ ngang vai, hít vào khi hạ chậm 2 giây.',
    cameraAngle: 'Góc chính diện',
    animationKey: 'lateral_raise',
    fixes: [
      'Ép vai xuống xa tai, vươn hai quả tạ ra xa hai bên tường thay vì nhún lên.',
      'Giảm tạ nếu phải vung hông lấy đà.'
    ],
    alternatives: ['reverse-pec-deck', 'dumbbell-shoulder-press'],
  },
  'reverse-pec-deck': {
    tempo: '2-0-1-1',
    tempoDetail: '2s trả chậm · 1s quét ngang ra sau · 1s giữ',
    breathing: 'Thở ra khi quét tay ra sau, hít vào khi khép tay về trước.',
    cameraAngle: 'Góc trên / sau vai',
    animationKey: 'chest_fly',
    fixes: [
      'Tưởng tượng đẩy mu bàn tay sang hai bên rộng ra để cô lập vai sau, hạn chế ép sâu bả vai.'
    ],
    alternatives: ['face-pull', 'dumbbell-lateral-raise'],
  },
  'barbell-bicep-curl': {
    tempo: '3-0-1-1',
    tempoDetail: '3s hạ gần thẳng tay · 1s cuốn lên · 1s siết đỉnh',
    breathing: 'Thở ra khi cuốn thanh lên, hít vào khi hạ chậm kiểm soát.',
    cameraAngle: 'Góc ngang (soi chuyển động khuỷu tay)',
    animationKey: 'bicep_curl',
    fixes: [
      'Ghim chặt khuỷu tay sát sườn, gồng mông giữ lưng không đung đưa.',
      'Hạ xuống duỗi thẳng ~95% để ăn trọn biên độ cơ nhị đầu.'
    ],
    alternatives: ['incline-dumbbell-curl', 'hammer-curl'],
  },
  'incline-dumbbell-curl': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ giãn hết · 1s giữ đáy · 1s cuốn lên',
    breathing: 'Hít vào khi hạ tạ giãn sâu, thở ra khi cuốn tạ lên.',
    cameraAngle: 'Góc ngang ghế dốc',
    animationKey: 'bicep_curl',
    fixes: [
      'Giữ bắp tay trên dựng thẳng chúc xuống sàn phía sau thân suốt bài.'
    ],
    alternatives: ['barbell-bicep-curl', 'hammer-curl'],
  },
  'hammer-curl': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ kiểm soát · 1s cuốn kiểu búa · 1s giữ',
    breathing: 'Thở ra khi cuốn lên, hít vào khi hạ xuống.',
    cameraAngle: 'Góc nghiêng 45°',
    animationKey: 'bicep_curl',
    fixes: [
      'Giữ cổ tay trung lập thẳng hàng, không xoay ngửa cổ tay hay vung vai.'
    ],
    alternatives: ['barbell-bicep-curl', 'incline-dumbbell-curl'],
  },
  'cable-tricep-pushdown': {
    tempo: '2-0-1-1',
    tempoDetail: '2s gập lên ngang ngực · 1s duỗi khóa · 1s tách dây',
    breathing: 'Thở ra khi đẩy thẳng dây xuống đáy, hít vào khi nhả lên.',
    cameraAngle: 'Góc ngang bên hông',
    animationKey: 'tricep_pushdown',
    fixes: [
      'Khóa cố định bắp tay trên áp sát sườn như bản lề.',
      'Đứng hơi gần dây cáp và không dùng trọng lượng thân đè xuống.'
    ],
    alternatives: ['overhead-tricep-extension', 'dumbbell-tricep-extension', 'chest-dip'],
  },
  'overhead-tricep-extension': {
    tempo: '3-1-1-0',
    tempoDetail: '3s gập sâu sau đầu · 1s giãn tối đa · 1s duỗi thẳng',
    breathing: 'Hít vào khi gập khuỷu tay kéo giãn, thở ra khi duỗi thẳng tay.',
    cameraAngle: 'Góc ngang',
    animationKey: 'overhead_tricep',
    fixes: [
      'Khép khuỷu tay hướng về trước cạnh tai, siết bụng chống võng lưng.'
    ],
    alternatives: ['cable-tricep-pushdown', 'dumbbell-tricep-extension'],
  },
  'barbell-back-squat': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ sâu song song · 1s giữ vững · 1s đạp đứng dậy',
    breathing: 'Hít căng bụng 360° ở trên trước khi xuống, nín giữ qua điểm khó nhất rồi thở ra.',
    cameraAngle: 'Góc ngang hoặc 45° trước (kiểm tra độ sâu & gối)',
    animationKey: 'squat',
    fixes: [
      'Chủ động xoay nhẹ mũi chân 20° và đẩy hai gối mở theo đúng hướng mũi chân.',
      'Kê đĩa tạ mỏng dưới gót hoặc cải thiện độ dẻo cổ chân nếu gót bị nhấc.'
    ],
    alternatives: ['leg-press', 'bulgarian-split-squat', 'bodyweight-split-squat'],
  },
  'leg-press': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ sâu · 1s dừng đáy không nhổng mông · 1s đạp lên',
    breathing: 'Hít sâu trước khi hạ bàn đạp, thở ra khi đạp qua đoạn nặng nhất.',
    cameraAngle: 'Góc ngang hông',
    animationKey: 'leg_press',
    fixes: [
      'Dừng đạp khi gối còn hơi mở ~5°, tuyệt đối không khóa giật khớp gối.',
      'Dừng hạ ngay trước điểm xương chậu cuộn nhấc khỏi đệm ghế.'
    ],
    alternatives: ['barbell-back-squat', 'leg-extension', 'bulgarian-split-squat'],
  },
  'bulgarian-split-squat': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ thẳng hông · 1s đáy · 1s đạp chân trước',
    breathing: 'Hít vào khi hạ người, thở ra mạnh khi đạp chân trước đứng lên.',
    cameraAngle: 'Góc ngang / 45°',
    animationKey: 'split_squat',
    fixes: [
      'Đứng hai chân rộng bằng hông theo chiều ngang (như đường ray) để giữ thăng bằng vững.',
      'Đặt 80–90% trọng lượng dồn vào chân trụ phía trước.'
    ],
    alternatives: ['barbell-back-squat', 'bodyweight-split-squat', 'leg-press'],
  },
  'leg-extension': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ giữ căng · 1s đá lên · 1s siết đỉnh đùi trước',
    breathing: 'Thở ra khi đá thẳng chân lên, hít vào khi hạ chậm xuống.',
    cameraAngle: 'Góc ngang',
    animationKey: 'leg_extension',
    fixes: [
      'Nắm chắc hai tay cầm bên ghế ghim mông dính mặt đệm suốt set.'
    ],
    alternatives: ['leg-press', 'bulgarian-split-squat'],
  },
  'romanian-deadlift': {
    tempo: '3-1-1-0',
    tempoDetail: '3s đẩy hông ra sau · 1s căng đùi sau · 1s đẩy hông đứng thẳng',
    breathing: 'Hít sâu gồng cứng bụng trước khi gập hông, thở ra khi khóa hông đứng thẳng.',
    cameraAngle: 'Góc ngang (soi độ phẳng cột sống)',
    animationKey: 'rdl',
    fixes: [
      'Dừng hạ ngay khi hông không lùi thêm được nữa (thường ngang giữa ống đồng) để lưng luôn thẳng.',
      'Giữ góc gối chùng nhẹ ~15° cố định suốt bài.'
    ],
    alternatives: ['dumbbell-rdl', 'lying-leg-curl', 'barbell-hip-thrust'],
  },
  'lying-leg-curl': {
    tempo: '3-0-1-1',
    tempoDetail: '3s duỗi chậm · 1s cuốn gót về mông · 1s giữ',
    breathing: 'Thở ra khi cuốn gót lên, hít vào khi duỗi thẳng chậm.',
    cameraAngle: 'Góc ngang hông',
    animationKey: 'leg_curl',
    fixes: [
      'Ép mạnh hông trước xuống đệm máy, không để mông nhổng lên khi mệt.'
    ],
    alternatives: ['romanian-deadlift', 'dumbbell-rdl'],
  },
  'barbell-hip-thrust': {
    tempo: '2-0-1-2',
    tempoDetail: '2s hạ hông · 1s đẩy khóa trục · 2s siết mông đỉnh',
    breathing: 'Hít vào ở dưới, thở ra khi đẩy hông lên và siết chặt mông 1–2s.',
    cameraAngle: 'Góc ngang (kiểm tra cẳng chân vuông góc 90°)',
    animationKey: 'hip_thrust',
    fixes: [
      'Thu cằm nhẹ mắt nhìn thẳng về trước giúp xương sườn khép, chống võng thắt lưng.',
      'Điều chỉnh khoảng cách bàn chân sao cho cẳng chân thẳng đứng 90° ở đỉnh.'
    ],
    alternatives: ['single-leg-glute-bridge', 'romanian-deadlift'],
  },
  'standing-calf-raise': {
    tempo: '2-2-1-1',
    tempoDetail: '2s hạ sâu · 2s dừng đáy · 1s nhón hết biên độ · 1s giữ đỉnh',
    breathing: 'Hít vào khi hạ gót sâu, thở ra khi nhón lên cao.',
    cameraAngle: 'Góc ngang cổ chân',
    animationKey: 'calf_raise',
    fixes: [
      'Bắt buộc dừng 1.5–2s ở điểm thấp nhất để gân gót hết đàn hồi trước khi nhón lên.'
    ],
    alternatives: ['single-leg-calf-raise'],
  },
  'hanging-leg-raise': {
    tempo: '2-0-1-1',
    tempoDetail: '2s hạ không đung đưa · 1s cuộn chậu nâng gối · 1s siết bụng',
    breathing: 'Thở sạch hết hơi khi cuộn xương chậu nâng gối lên ngực.',
    cameraAngle: 'Góc ngang thân người',
    animationKey: 'hanging_raise',
    fixes: [
      'Cuộn tròn lưng dưới hướng xương mu về phía rốn ở nửa cuối chuyển động.'
    ],
    alternatives: ['cable-crunch', 'plank'],
  },
  'cable-crunch': {
    tempo: '2-0-1-1',
    tempoDetail: '2s mở lưng lên · 1s cuộn cột sống xuống · 1s siết cứng',
    breathing: 'Thở mạnh ra hết khi cuộn bụng xuống gần đùi.',
    cameraAngle: 'Góc ngang',
    animationKey: 'cable_crunch',
    fixes: [
      'Khóa cố định hông vuông góc trên đầu gối, chỉ cuộn cong phần cột sống ngực–thắt lưng.'
    ],
    alternatives: ['hanging-leg-raise', 'plank'],
  },
  'plank': {
    tempo: 'Tĩnh (Isometric)',
    tempoDetail: 'Giữ căng toàn thân 30–60s chất lượng cao',
    breathing: 'Thở đều nhịp ngắn nhưng giữ áp lực thành bụng cứng như sắp đón cú đấm.',
    cameraAngle: 'Góc ngang đầu–gót chân',
    animationKey: 'plank',
    fixes: [
      'Cuộn nhẹ xương chậu ra sau và siết cứng cơ mông để hết võng lưng.'
    ],
    alternatives: ['hanging-leg-raise', 'cable-crunch'],
  },
  'dumbbell-rdl': {
    tempo: '3-1-1-0',
    tempoDetail: '3s đẩy hông lùi · 1s căng đùi sau · 1s siết mông đứng lên',
    breathing: 'Hít sâu ở trên, thở ra khi đứng thẳng siết mông.',
    cameraAngle: 'Góc ngang',
    animationKey: 'rdl',
    fixes: [
      'Giữ hai quả tạ trượt sát mặt trước đùi/ống đồng và dừng ngay khi hông dừng lùi.'
    ],
    alternatives: ['romanian-deadlift', 'single-leg-glute-bridge'],
  },
  'dumbbell-tricep-extension': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ sâu sau gáy · 1s giãn đầu dài · 1s duỗi thẳng',
    breathing: 'Hít vào khi hạ tạ sau đầu, thở ra khi duỗi tay lên.',
    cameraAngle: 'Góc ngang / nghiêng 45°',
    animationKey: 'overhead_tricep',
    fixes: [
      'Giữ hai khuỷu tay khép hướng về trước, gồng core chống ưỡn lưng.'
    ],
    alternatives: ['cable-tricep-pushdown', 'overhead-tricep-extension'],
  },
  'bodyweight-split-squat': {
    tempo: '3-1-1-0',
    tempoDetail: '3s hạ chậm · 1s giữ đáy · 1s đạp chân trước',
    breathing: 'Hít vào khi hạ, thở ra khi đạp đứng dậy.',
    cameraAngle: 'Góc ngang',
    animationKey: 'split_squat',
    fixes: [
      'Giữ mũi chân, đầu gối và hông chân trước thẳng hàng, không đổ gối vào trong.'
    ],
    alternatives: ['bulgarian-split-squat', 'barbell-back-squat'],
  },
  'single-leg-glute-bridge': {
    tempo: '2-0-1-2',
    tempoDetail: '2s hạ gần chạm sàn · 1s đẩy lên · 2s siết mông',
    breathing: 'Thở ra khi đẩy hông lên đỉnh, hít vào khi hạ xuống.',
    cameraAngle: 'Góc ngang',
    animationKey: 'hip_thrust',
    fixes: [
      'Giữ xương chậu cân bằng không nghiêng vẹo, đạp lực qua gót chân trụ.'
    ],
    alternatives: ['barbell-hip-thrust', 'dumbbell-rdl'],
  },
  'single-leg-calf-raise': {
    tempo: '2-2-1-1',
    tempoDetail: '2s hạ sâu · 2s dừng đáy · 1s nhón cao · 1s giữ đỉnh',
    breathing: 'Hít vào khi hạ gót sâu, thở ra khi nhón lên.',
    cameraAngle: 'Góc ngang cổ chân',
    animationKey: 'calf_raise',
    fixes: [
      'Không bật nảy ở đáy; luôn dừng rõ 1.5s trước khi nhón lên.'
    ],
    alternatives: ['standing-calf-raise'],
  },
};
