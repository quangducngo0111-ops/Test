/* Extra original Task 2 translation practice; distinct from in-class handouts. */
(function(){
const base=window.SC_FOUNDATION_PROCESS_DATA;
if(!base||!base.task2)return;
const extras=[
  {
    "id": 9,
    "structureKey": "despite",
    "structure": "Despite + noun phrase / V-ing, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Despite + noun phrase / V-ing, S + V.",
    "example": "",
    "prompt": "Mặc dù chi phí lắp đặt ban đầu cao, các tòa nhà tiết kiệm năng lượng có thể giảm hóa đơn điện trong dài hạn.",
    "answer": "Despite the high initial installation costs, energy-efficient buildings can reduce electricity bills in the long term.",
    "vocabulary": [
      [
        "initial installation costs",
        "chi phí lắp đặt ban đầu"
      ],
      [
        "energy-efficient buildings",
        "tòa nhà tiết kiệm năng lượng"
      ],
      [
        "electricity bills",
        "hóa đơn điện"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 10,
    "structureKey": "despite",
    "structure": "Despite + V-ing, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Despite + V-ing, S + V.",
    "example": "",
    "prompt": "Dù phải dành thêm thời gian chuẩn bị bài, giáo viên có thể thiết kế hoạt động phù hợp với trình độ từng học sinh.",
    "answer": "Despite spending additional time preparing lessons, teachers can design activities suited to individual students' abilities.",
    "vocabulary": [
      [
        "spend additional time",
        "dành thêm thời gian"
      ],
      [
        "prepare lessons",
        "chuẩn bị bài"
      ],
      [
        "suited to",
        "phù hợp với"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 11,
    "structureKey": "in-spite-of",
    "structure": "In spite of + noun phrase, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc In spite of + noun phrase, S + V.",
    "example": "",
    "prompt": "Bất chấp sự phát triển nhanh của mua sắm trực tuyến, cửa hàng địa phương vẫn đóng vai trò quan trọng trong cộng đồng.",
    "answer": "In spite of the rapid growth of online shopping, local shops still play an important role in communities.",
    "vocabulary": [
      [
        "rapid growth",
        "sự phát triển nhanh"
      ],
      [
        "local shops",
        "cửa hàng địa phương"
      ],
      [
        "play an important role",
        "đóng vai trò quan trọng"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 12,
    "structureKey": "as-a-result",
    "structure": "S + V. As a result, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V. As a result, S + V.",
    "example": "",
    "prompt": "Nhiều khu dân cư thiếu không gian xanh. Kết quả là trẻ em có ít cơ hội vui chơi ngoài trời hơn.",
    "answer": "Many residential areas lack green spaces. As a result, children have fewer opportunities to play outdoors.",
    "vocabulary": [
      [
        "residential areas",
        "khu dân cư"
      ],
      [
        "green spaces",
        "không gian xanh"
      ],
      [
        "opportunities to play outdoors",
        "cơ hội vui chơi ngoài trời"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 13,
    "structureKey": "therefore",
    "structure": "S + V; therefore, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V; therefore, S + V.",
    "example": "",
    "prompt": "Các khóa đào tạo nghề cung cấp kỹ năng thực hành; vì vậy, chúng có thể giúp người học tìm việc dễ dàng hơn.",
    "answer": "Vocational courses provide practical skills; therefore, they can help learners find employment more easily.",
    "vocabulary": [
      [
        "vocational courses",
        "khóa đào tạo nghề"
      ],
      [
        "practical skills",
        "kỹ năng thực hành"
      ],
      [
        "find employment",
        "tìm việc"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 14,
    "structureKey": "thereby",
    "structure": "S + V, thereby + V-ing",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V, thereby + V-ing.",
    "example": "",
    "prompt": "Các thành phố có thể bổ sung làn đường dành riêng cho xe đạp, nhờ đó khuyến khích thêm người đi lại bằng phương tiện này.",
    "answer": "Cities can introduce dedicated cycling lanes, thereby encouraging more people to travel by bicycle.",
    "vocabulary": [
      [
        "dedicated cycling lanes",
        "làn đường riêng cho xe đạp"
      ],
      [
        "encourage",
        "khuyến khích"
      ],
      [
        "travel by bicycle",
        "đi xe đạp"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 15,
    "structureKey": "consequently",
    "structure": "S + V. Consequently, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V. Consequently, S + V.",
    "example": "",
    "prompt": "Các hộ gia đình đang dành nhiều tiền hơn cho thực phẩm thiết yếu. Do đó, họ còn ít ngân sách cho các hoạt động giải trí.",
    "answer": "Households are spending more on essential food items. Consequently, they have less money available for leisure activities.",
    "vocabulary": [
      [
        "households",
        "hộ gia đình"
      ],
      [
        "essential food items",
        "thực phẩm thiết yếu"
      ],
      [
        "leisure activities",
        "hoạt động giải trí"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 16,
    "structureKey": "as-a-result-of",
    "structure": "As a result of + noun / V-ing, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc As a result of + noun / V-ing, S + V.",
    "example": "",
    "prompt": "Do việc mở rộng hệ thống tàu điện, người dân ở các khu ngoại ô có thể tiếp cận trung tâm thành phố thuận tiện hơn.",
    "answer": "As a result of expanding the metro network, residents in suburban areas can reach the city centre more conveniently.",
    "vocabulary": [
      [
        "expand the metro network",
        "mở rộng mạng lưới tàu điện"
      ],
      [
        "suburban areas",
        "khu ngoại ô"
      ],
      [
        "conveniently",
        "thuận tiện"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 17,
    "structureKey": "due-to",
    "structure": "S + V + due to + noun phrase",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V + due to + noun phrase.",
    "example": "",
    "prompt": "Một số học sinh gặp khó khăn khi tập trung do tiếng ồn liên tục trong môi trường học tập.",
    "answer": "Some students struggle to concentrate due to constant noise in their learning environment.",
    "vocabulary": [
      [
        "struggle to concentrate",
        "khó tập trung"
      ],
      [
        "constant noise",
        "tiếng ồn liên tục"
      ],
      [
        "learning environment",
        "môi trường học tập"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 18,
    "structureKey": "owing-to",
    "structure": "Owing to + noun phrase, S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Owing to + noun phrase, S + V.",
    "example": "",
    "prompt": "Do chi phí thuê nhà tăng, nhiều lao động trẻ lựa chọn sống xa trung tâm.",
    "answer": "Owing to rising rental costs, many young workers choose to live farther from the city centre.",
    "vocabulary": [
      [
        "rising rental costs",
        "chi phí thuê nhà tăng"
      ],
      [
        "young workers",
        "lao động trẻ"
      ],
      [
        "farther from",
        "xa hơn so với"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 19,
    "structureKey": "whereas",
    "structure": "S + V, whereas + S + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V, whereas + S + V.",
    "example": "",
    "prompt": "Các thư viện công cộng cung cấp tài liệu miễn phí, trong khi dịch vụ học trực tuyến thường yêu cầu trả phí đăng ký.",
    "answer": "Public libraries provide free resources, whereas online learning services often require subscription fees.",
    "vocabulary": [
      [
        "public libraries",
        "thư viện công cộng"
      ],
      [
        "free resources",
        "tài liệu miễn phí"
      ],
      [
        "subscription fees",
        "phí đăng ký"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 20,
    "structureKey": "while",
    "structure": "While + clause, + main clause",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc While + clause, + main clause.",
    "example": "",
    "prompt": "Trong khi làm việc từ xa giúp giảm thời gian đi lại, nó có thể khiến việc phối hợp trong nhóm trở nên khó khăn hơn.",
    "answer": "While remote work reduces commuting time, it can make team coordination more difficult.",
    "vocabulary": [
      [
        "remote work",
        "làm việc từ xa"
      ],
      [
        "commuting time",
        "thời gian đi lại"
      ],
      [
        "team coordination",
        "phối hợp nhóm"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 21,
    "structureKey": "not-only",
    "structure": "S + not only + V + but also + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + not only + V + but also + V.",
    "example": "",
    "prompt": "Các hoạt động thể thao ở trường không chỉ cải thiện sức khỏe thể chất mà còn giúp học sinh xây dựng kỹ năng hợp tác.",
    "answer": "School sports activities not only improve physical health but also help students develop teamwork skills.",
    "vocabulary": [
      [
        "physical health",
        "sức khỏe thể chất"
      ],
      [
        "develop teamwork skills",
        "phát triển kỹ năng hợp tác"
      ],
      [
        "sports activities",
        "hoạt động thể thao"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 22,
    "structureKey": "so-that",
    "structure": "S + V + so that + S + can + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V + so that + S + can + V.",
    "example": "",
    "prompt": "Trường học nên cung cấp tài liệu ở nhiều định dạng để học sinh khuyết tật có thể tiếp cận bài học dễ dàng hơn.",
    "answer": "Schools should provide materials in different formats so that students with disabilities can access lessons more easily.",
    "vocabulary": [
      [
        "different formats",
        "nhiều định dạng"
      ],
      [
        "students with disabilities",
        "học sinh khuyết tật"
      ],
      [
        "access lessons",
        "tiếp cận bài học"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 23,
    "structureKey": "in-order-to",
    "structure": "In order to + V, S + should + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc In order to + V, S + should + V.",
    "example": "",
    "prompt": "Để giảm rác thải nhựa dùng một lần, các siêu thị nên khuyến khích khách hàng mang theo túi có thể tái sử dụng.",
    "answer": "In order to reduce single-use plastic waste, supermarkets should encourage customers to bring reusable bags.",
    "vocabulary": [
      [
        "single-use plastic waste",
        "rác thải nhựa dùng một lần"
      ],
      [
        "reusable bags",
        "túi tái sử dụng"
      ],
      [
        "encourage customers",
        "khuyến khích khách hàng"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 24,
    "structureKey": "provided-that",
    "structure": "S + can + V, provided that + clause",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + can + V, provided that + clause.",
    "example": "",
    "prompt": "Học sinh có thể sử dụng công cụ AI để nghiên cứu, miễn là các em kiểm tra thông tin và tự hoàn thành bài tập.",
    "answer": "Students can use AI tools for research, provided that they verify information and complete their assignments independently.",
    "vocabulary": [
      [
        "AI tools for research",
        "công cụ AI để nghiên cứu"
      ],
      [
        "verify information",
        "kiểm tra thông tin"
      ],
      [
        "independently",
        "một cách độc lập"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 25,
    "structureKey": "unless",
    "structure": "Unless + clause, + main clause",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Unless + clause, + main clause.",
    "example": "",
    "prompt": "Nếu chính quyền không đầu tư vào xử lý nước thải, chất lượng sông ngòi khó có thể cải thiện.",
    "answer": "Unless local authorities invest in wastewater treatment, river water quality is unlikely to improve.",
    "vocabulary": [
      [
        "local authorities",
        "chính quyền địa phương"
      ],
      [
        "wastewater treatment",
        "xử lý nước thải"
      ],
      [
        "unlikely to improve",
        "khó có thể cải thiện"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 26,
    "structureKey": "even-though",
    "structure": "Even though + clause, + main clause",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Even though + clause, + main clause.",
    "example": "",
    "prompt": "Dù sách điện tử rất thuận tiện, một số người đọc vẫn thích sách giấy vì chúng giúp họ tập trung hơn.",
    "answer": "Even though e-books are convenient, some readers still prefer printed books because they help them concentrate.",
    "vocabulary": [
      [
        "e-books",
        "sách điện tử"
      ],
      [
        "printed books",
        "sách giấy"
      ],
      [
        "concentrate",
        "tập trung"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 27,
    "structureKey": "rather-than",
    "structure": "Rather than + V-ing, S + should + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Rather than + V-ing, S + should + V.",
    "example": "",
    "prompt": "Thay vì cấm hoàn toàn điện thoại trong lớp, nhà trường nên hướng dẫn học sinh sử dụng chúng có trách nhiệm.",
    "answer": "Rather than banning phones completely in classrooms, schools should teach students to use them responsibly.",
    "vocabulary": [
      [
        "ban completely",
        "cấm hoàn toàn"
      ],
      [
        "responsibly",
        "có trách nhiệm"
      ],
      [
        "classrooms",
        "lớp học"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 28,
    "structureKey": "which-in-turn",
    "structure": "S + V, which in turn + V(s)",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V, which in turn + V(s).",
    "example": "",
    "prompt": "Việc đọc sách thường xuyên mở rộng vốn từ của trẻ, và điều này tiếp tục cải thiện khả năng diễn đạt của các em.",
    "answer": "Regular reading expands children's vocabulary, which in turn improves their ability to express ideas.",
    "vocabulary": [
      [
        "regular reading",
        "đọc sách thường xuyên"
      ],
      [
        "expand vocabulary",
        "mở rộng vốn từ"
      ],
      [
        "express ideas",
        "diễn đạt ý tưởng"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 29,
    "structureKey": "by-doing-so",
    "structure": "S + can + V. By doing so, S + can + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + can + V. By doing so, S + can + V.",
    "example": "",
    "prompt": "Các doanh nghiệp có thể cho phép nhân viên chọn giờ làm linh hoạt. Bằng cách đó, họ có thể giảm áp lực trong giờ cao điểm.",
    "answer": "Companies can allow employees to choose flexible working hours. By doing so, they can reduce pressure during rush hour.",
    "vocabulary": [
      [
        "flexible working hours",
        "giờ làm linh hoạt"
      ],
      [
        "rush hour",
        "giờ cao điểm"
      ],
      [
        "reduce pressure",
        "giảm áp lực"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 30,
    "structureKey": "regardless-of",
    "structure": "Regardless of + noun phrase, S + should + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc Regardless of + noun phrase, S + should + V.",
    "example": "",
    "prompt": "Bất kể mức thu nhập của gia đình, mọi trẻ em đều nên được tiếp cận giáo dục chất lượng.",
    "answer": "Regardless of their family's income, all children should have access to quality education.",
    "vocabulary": [
      [
        "family income",
        "thu nhập gia đình"
      ],
      [
        "have access to",
        "được tiếp cận"
      ],
      [
        "quality education",
        "giáo dục chất lượng"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 31,
    "structureKey": "so-as-to",
    "structure": "S + V + so as to + V",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc S + V + so as to + V.",
    "example": "",
    "prompt": "Thành phố nên cải thiện hệ thống đèn đường nhằm tăng mức độ an toàn cho người đi bộ vào ban đêm.",
    "answer": "Cities should improve street lighting so as to increase pedestrian safety at night.",
    "vocabulary": [
      [
        "street lighting",
        "đèn đường"
      ],
      [
        "pedestrian safety",
        "an toàn cho người đi bộ"
      ],
      [
        "at night",
        "vào ban đêm"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  },
  {
    "id": 32,
    "structureKey": "thereby",
    "structure": "By + V-ing, S + can + V, thereby + V-ing",
    "explanation": "Luyện chuyển quan hệ lập luận bằng cấu trúc By + V-ing, S + can + V, thereby + V-ing.",
    "example": "",
    "prompt": "Bằng cách số hóa hồ sơ y tế, bệnh viện có thể giảm thủ tục giấy tờ và nhờ đó tiết kiệm thời gian cho nhân viên.",
    "answer": "By digitising medical records, hospitals can reduce paperwork, thereby saving staff time.",
    "vocabulary": [
      [
        "digitise medical records",
        "số hóa hồ sơ y tế"
      ],
      [
        "reduce paperwork",
        "giảm thủ tục giấy tờ"
      ],
      [
        "save staff time",
        "tiết kiệm thời gian nhân viên"
      ]
    ],
    "topic": "Ứng dụng trong Writing Task 2"
  }
];
const originalKeys=['contribute-to','although','by-ing','if','encouraged-to','likely-to','one-solution','lead-to'];
const originalHints=[
 [['excessive use','sử dụng quá mức'],['private vehicles','xe cá nhân'],['air pollution','ô nhiễm không khí']],
 [['online learning','học trực tuyến'],['convenient','tiện lợi'],['face-to-face interaction','tương tác trực tiếp']],
 [['invest in','đầu tư vào'],['public transport','giao thông công cộng'],['traffic congestion','ùn tắc giao thông']],
 [['financial literacy','kiến thức tài chính'],['manage money','quản lý tiền'],['teach','giảng dạy']],
 [['young people','giới trẻ'],['volunteer activities','hoạt động tình nguyện'],['take part in','tham gia']],
 [['automation','tự động hóa'],['skills required','kỹ năng được yêu cầu'],['workers','người lao động']],
 [['funding','ngân sách'],['public transport','phương tiện công cộng'],['increase','tăng']],
 [['academic pressure','áp lực học tập'],['students','học sinh'],['increased','gia tăng']]
];
base.task2.guided.slice(0,8).forEach((item,i)=>{item.structureKey=originalKeys[i];item.vocabulary=originalHints[i];});
const examples=[
 'Despite limited resources, small schools can provide effective support.',
 'Despite working long hours, many parents spend time with their children.',
 'In spite of traffic delays, the delivery service remains popular.',
 'Many jobs require digital skills. As a result, training is increasingly important.',
 'Recycling reduces household waste; therefore, it can protect natural resources.',
 'The government improved park facilities, thereby attracting more visitors.',
 'Public transport fares increased. Consequently, some passengers began cycling.',
 'As a result of better lighting, pedestrians feel safer after dark.',
 'Many employees experience fatigue due to irregular working hours.',
 'Owing to poor road conditions, buses often run late.',
 'Urban schools may be crowded, whereas rural schools often have smaller classes.',
 'While public transport is affordable, it may be less convenient in remote areas.',
 'Regular exercise not only strengthens the body but also improves mood.',
 'Libraries provide quiet rooms so that students can study effectively.',
 'In order to conserve water, households should repair leaking taps.',
 'Residents may use the facilities, provided that they follow safety rules.',
 'Unless factories reduce emissions, air quality will continue to worsen.',
 'Even though the scheme is expensive, it may provide long-term benefits.',
 'Rather than driving short distances, people should consider walking.',
 'Greater confidence encourages participation, which in turn improves communication.',
 'Schools can provide nutritious meals. By doing so, they support pupils’ health.',
 'Regardless of their location, students should have access to educational resources.',
 'Cities should install ramps so as to make stations more accessible.',
 'By improving waste collection, councils can cut pollution, thereby protecting wildlife.'
];
const descriptions={
 'despite':'Despite + danh từ/cụm danh từ hoặc V-ing; không dùng trực tiếp một mệnh đề hoàn chỉnh sau despite.',
 'in-spite-of':'In spite of + danh từ/cụm danh từ hoặc V-ing.',
 'as-a-result':'As a result nối kết quả với ý nguyên nhân đã nêu ở câu trước.',
 'therefore':'Therefore là trạng từ liên kết kết quả; cần ngăn cách hai mệnh đề đúng dấu câu.',
 'thereby':'Thereby + V-ing mô tả kết quả trực tiếp của hành động ở mệnh đề chính.',
 'consequently':'Consequently kết nối nguyên nhân và hệ quả.',
 'as-a-result-of':'As a result of + danh từ/cụm danh từ/V-ing diễn đạt nguyên nhân.',
 'due-to':'Due to + danh từ/cụm danh từ/V-ing, không đứng trực tiếp trước mệnh đề.',
 'owing-to':'Owing to + danh từ/cụm danh từ/V-ing.',
 'whereas':'Whereas nối hai mệnh đề có ý đối lập.',
 'while':'While + mệnh đề nhượng bộ, sau đó là mệnh đề chính.',
 'not-only':'Not only ... but also ... nối hai thành phần song song.',
 'so-that':'So that + mệnh đề diễn đạt mục đích.',
 'in-order-to':'In order to + động từ nguyên mẫu.',
 'provided-that':'Provided that + mệnh đề điều kiện.',
 'unless':'Unless + mệnh đề tương đương if ... not; không phủ định hai lần.',
 'even-though':'Even though + mệnh đề nhượng bộ.',
 'rather-than':'Rather than + V-ing/danh từ, diễn đạt lựa chọn thay thế.',
 'which-in-turn':'Which in turn diễn đạt hệ quả tiếp theo của ý trước.',
 'by-doing-so':'By doing so nhắc lại hành động trước đó, nêu hệ quả.',
 'regardless-of':'Regardless of + danh từ/cụm danh từ/V-ing.',
 'so-as-to':'So as to + động từ nguyên mẫu, nêu mục đích.'
};
extras.forEach((item,i)=>{item.example=examples[i];item.explanation=descriptions[item.structureKey];});
for(const item of extras){if(!base.task2.guided.some(q=>q.id===item.id))base.task2.guided.push(item);}
base.task2.title='Writing Task 2 · Luyện dịch cấu trúc câu';
base.task2.source='Luyện diễn đạt lập luận bằng nhiều cấu trúc học thuật';
})();