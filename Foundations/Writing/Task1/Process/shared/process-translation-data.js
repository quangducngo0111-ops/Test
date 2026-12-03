/* Foundation Process translation / sentence-construction datasets. */
window.SC_FOUNDATION_PROCESS_DATA = {
  "linear": {
    "title": "Linear Process",
    "vi": "Quy trình tuyến tính",
    "subtitle": "Các bước sản xuất và xử lý theo thứ tự từ đầu vào đến sản phẩm cuối",
    "source": "14 cấu trúc và 14 bài xây dựng câu từ tài liệu người dùng cung cấp",
    "guided": [
      {
        "id": 1,
        "structure": "S + is/are + then + V3",
        "explanation": "Sau đó, chủ thể được thực hiện công đoạn tiếp theo.",
        "example": "The coffee beans are then roasted at a high temperature.",
        "prompt": "Hạt cacao sau đó được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Cocoa beans are then dried in the sun."
      },
      {
        "id": 2,
        "structure": "S + is/are + subsequently + V3",
        "explanation": "Chủ thể tiếp đó được thực hiện công đoạn kế tiếp.",
        "example": "The paper pulp is subsequently pressed into thin sheets.",
        "prompt": "Hạt cacao tiếp đó được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Cocoa beans are subsequently dried in the sun."
      },
      {
        "id": 3,
        "structure": "After being + V3, S + is/are + V3",
        "explanation": "Sau khi được thực hiện công đoạn thứ nhất, chủ thể được thực hiện công đoạn tiếp theo.",
        "example": "After being washed, the oranges are squeezed to extract their juice.",
        "prompt": "Sau khi được lên men, hạt cacao được phơi khô dưới ánh nắng mặt trời.",
        "answer": "After being fermented, cocoa beans are dried in the sun."
      },
      {
        "id": 4,
        "structure": "Once + S + has/have been + V3, S + is/are + V3",
        "explanation": "Một khi công đoạn trước đã hoàn tất, công đoạn tiếp theo được thực hiện.",
        "example": "Once the milk has been pasteurised, it is transferred to a cooling tank.",
        "prompt": "Một khi hạt cacao đã được lên men, chúng được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Once the cocoa beans have been fermented, they are dried in the sun."
      },
      {
        "id": 5,
        "structure": "After + S + has/have been + V3, S + is/are + V3",
        "explanation": "Sau khi công đoạn trước đã hoàn tất, công đoạn tiếp theo diễn ra.",
        "example": "After the glass has been melted, it is poured into moulds.",
        "prompt": "Sau khi hạt cacao đã được lên men, chúng được phơi khô dưới ánh nắng mặt trời.",
        "answer": "After the cocoa beans have been fermented, they are dried in the sun."
      },
      {
        "id": 6,
        "structure": "S + is/are + V3 + before being + V3",
        "explanation": "Chủ thể được thực hiện công đoạn thứ nhất trước khi được thực hiện công đoạn thứ hai.",
        "example": "The tea leaves are dried before being packaged.",
        "prompt": "Hạt cacao được lên men trước khi được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Cocoa beans are fermented before being dried in the sun."
      },
      {
        "id": 7,
        "structure": "S + is/are + V3, after which + S + is/are + V3",
        "explanation": "Nối hai công đoạn bằng after which, thay cho after that.",
        "example": "The coffee beans are washed, after which they are roasted at a high temperature.",
        "prompt": "Hạt cacao được lên men, sau đó chúng được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Cocoa beans are fermented, after which they are dried in the sun."
      },
      {
        "id": 8,
        "structure": "Having been + V3, S + is/are + V3",
        "explanation": "Sau khi đã được thực hiện công đoạn thứ nhất, chủ thể được xử lý tiếp.",
        "example": "Having been cleaned, the cotton fibres are spun into yarn.",
        "prompt": "Sau khi đã được lên men, hạt cacao được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Having been fermented, cocoa beans are dried in the sun."
      },
      {
        "id": 9,
        "structure": "Following + noun phrase, S + is/are + V3",
        "explanation": "Sau một giai đoạn/công đoạn danh từ, chủ thể được xử lý tiếp.",
        "example": "Following the filtration stage, the drinking water is stored in tanks.",
        "prompt": "Sau quá trình lên men, hạt cacao được phơi khô dưới ánh nắng mặt trời.",
        "answer": "Following fermentation, cocoa beans are dried in the sun."
      },
      {
        "id": 10,
        "structure": "After this stage has been completed, S + is/are + V3",
        "explanation": "Sau khi giai đoạn vừa đề cập hoàn tất, công đoạn tiếp theo diễn ra.",
        "example": "The sugar cane is crushed to extract its juice. After this stage has been completed, the juice is filtered.",
        "prompt": "Sau khi giai đoạn này đã hoàn tất, hạt cacao được phơi khô dưới ánh nắng mặt trời.",
        "answer": "After this stage has been completed, cocoa beans are dried in the sun."
      },
      {
        "id": 11,
        "structure": "S + is/are + V3 + to + place, where + S + is/are + V3",
        "explanation": "Chủ thể được chuyển đến địa điểm để thực hiện công đoạn tiếp theo.",
        "example": "The oranges are transported to a factory, where they are washed and sorted.",
        "prompt": "Những quả cà chua được chuyển đến một nhà máy, nơi cuống, hạt và vỏ của chúng được loại bỏ.",
        "answer": "Tomatoes are transported to a factory, where their stalks, seeds and skins are removed."
      },
      {
        "id": 12,
        "structure": "S + is/are + V3 + into + noun, which + is/are + then + V3",
        "explanation": "Nguyên liệu biến thành sản phẩm trung gian và được xử lý tiếp.",
        "example": "The cotton fibres are spun into yarn, which is then woven into fabric.",
        "prompt": "Hạt cacao được nghiền thành một hỗn hợp sệt, sau đó hỗn hợp này được trộn với đường và sữa.",
        "answer": "Cocoa beans are crushed into a thick paste, which is then mixed with sugar and milk."
      },
      {
        "id": 13,
        "structure": "S + is/are + V3 + through + machine, which + V(s/es) + O",
        "explanation": "Chủ thể qua thiết bị; thiết bị thực hiện công đoạn tiếp theo.",
        "example": "The wheat grains are passed through a machine, which removes unwanted materials.",
        "prompt": "Những quả cam được đưa qua một chiếc máy, máy này ép chúng để lấy nước.",
        "answer": "Oranges are passed through a machine, which squeezes them to extract their juice."
      },
      {
        "id": 14,
        "structure": "S + whose + noun + has/have been + V3 + is/are + V3",
        "explanation": "Mô tả bộ phận nguyên liệu đã được xử lý trước khi nguyên liệu được xử lý tiếp.",
        "example": "The rice grains, whose outer husks have been removed, are subsequently polished.",
        "prompt": "Những hạt cà phê, có lớp vỏ ngoài đã được loại bỏ, sau đó được rang ở nhiệt độ cao.",
        "answer": "Coffee beans, whose outer husks have been removed, are subsequently roasted at a high temperature."
      }
    ],
    "construction": [
      {
        "id": 1,
        "structure": "S + is/are + then + V3",
        "steps": [
          "Cocoa beans → ferment",
          "Cocoa beans → dry in the sun"
        ],
        "answer": "Cocoa beans are fermented. They are then dried in the sun."
      },
      {
        "id": 2,
        "structure": "S + is/are + subsequently + V3",
        "steps": [
          "Cocoa beans → dry in the sun",
          "Cocoa beans → pack into bags"
        ],
        "answer": "Cocoa beans are dried in the sun and are subsequently packed into bags."
      },
      {
        "id": 3,
        "structure": "After being + V3, S + V",
        "steps": [
          "Cocoa beans → ferment",
          "Cocoa beans → dry in the sun"
        ],
        "answer": "After being fermented, cocoa beans are dried in the sun."
      },
      {
        "id": 4,
        "structure": "Once + S + has/have been + V3, S + V",
        "steps": [
          "Cocoa beans → dry in the sun",
          "Cocoa beans → pack into bags"
        ],
        "answer": "Once cocoa beans have been dried in the sun, they are packed into bags."
      },
      {
        "id": 5,
        "structure": "After + S + has/have been + V3, S + V",
        "steps": [
          "Cocoa beans → clean",
          "Cocoa beans → roast at a high temperature"
        ],
        "answer": "After cocoa beans have been cleaned, they are roasted at a high temperature."
      },
      {
        "id": 6,
        "structure": "S + V + before being + V3",
        "steps": [
          "Cocoa beans → roast at a high temperature",
          "Cocoa beans → crush"
        ],
        "answer": "Cocoa beans are roasted at a high temperature before being crushed."
      },
      {
        "id": 7,
        "structure": "after which + S + is/are + V3",
        "steps": [
          "Cocoa beans → ferment",
          "Cocoa beans → dry in the sun"
        ],
        "answer": "Cocoa beans are fermented, after which they are dried in the sun."
      },
      {
        "id": 8,
        "structure": "Having been + V3, S + V",
        "steps": [
          "Cocoa beans → roast",
          "Cocoa beans → crush to remove their outer shells"
        ],
        "answer": "Having been roasted, cocoa beans are crushed to remove their outer shells."
      },
      {
        "id": 9,
        "structure": "Following + noun phrase, S + V",
        "steps": [
          "Cocoa beans → ferment",
          "Cocoa beans → dry in the sun"
        ],
        "answer": "Following fermentation, cocoa beans are dried in the sun."
      },
      {
        "id": 10,
        "structure": "After this stage has been completed, S + V",
        "steps": [
          "Cocoa paste → mix with sugar and milk",
          "Mixture → pour into moulds"
        ],
        "answer": "Cocoa paste is mixed with sugar and milk. After this stage has been completed, the mixture is poured into moulds."
      },
      {
        "id": 11,
        "structure": "where + S + is/are + V3",
        "steps": [
          "Tomatoes → transport to a factory",
          "Stalks, seeds and skins → remove at the factory"
        ],
        "answer": "Tomatoes are transported to a factory, where their stalks, seeds and skins are removed."
      },
      {
        "id": 12,
        "structure": "which + is/are + then + V3",
        "steps": [
          "Cocoa beans → crush into a thick paste",
          "Thick paste → mix with sugar and milk"
        ],
        "answer": "Cocoa beans are crushed into a thick paste, which is then mixed with sugar and milk."
      },
      {
        "id": 13,
        "structure": "which + V(s/es) + O",
        "steps": [
          "Oranges → pass through a machine",
          "Machine → squeeze oranges to extract juice"
        ],
        "answer": "Oranges are passed through a machine, which squeezes them to extract their juice."
      },
      {
        "id": 14,
        "structure": "whose + noun + has/have been + V3",
        "steps": [
          "Coffee beans → remove outer shells",
          "Coffee beans → roast at a high temperature"
        ],
        "answer": "Coffee beans, whose outer shells have been removed, are roasted at a high temperature."
      }
    ]
  },
  "cyclical": {
    "title": "Cyclical Process",
    "vi": "Quy trình tuần hoàn",
    "subtitle": "Các giai đoạn lặp lại theo một vòng khép kín, ví dụ chu trình nước",
    "source": "Bài thực hành bổ sung theo đặc trưng chu trình tuần hoàn",
    "guided": [
      {
        "id": 1,
        "structure": "S + V(s/es) + before + S + V(s/es)",
        "explanation": "Nối hai sự việc tự nhiên diễn ra theo thứ tự.",
        "example": "Water evaporates before it condenses into clouds.",
        "prompt": "Nước bốc hơi trước khi hơi nước ngưng tụ thành các đám mây.",
        "answer": "Water evaporates before water vapour condenses into clouds."
      },
      {
        "id": 2,
        "structure": "Once + S + V(s/es), S + V(s/es)",
        "explanation": "Miêu tả giai đoạn tiếp theo trong chu trình.",
        "example": "Once the water vapour cools, it condenses into droplets.",
        "prompt": "Một khi hơi nước nguội đi, nó ngưng tụ thành những giọt nước nhỏ.",
        "answer": "Once water vapour cools, it condenses into small droplets."
      },
      {
        "id": 3,
        "structure": "After + V-ing, S + V(s/es)",
        "explanation": "Liên kết hai quá trình tự nhiên có cùng chủ thể.",
        "example": "After rising into the atmosphere, the vapour cools.",
        "prompt": "Sau khi bay lên bầu khí quyển, hơi nước nguội đi.",
        "answer": "After rising into the atmosphere, water vapour cools."
      },
      {
        "id": 4,
        "structure": "S + is/are + then + V3",
        "explanation": "Dùng bị động khi chủ thể chịu tác động.",
        "example": "The rainwater is then absorbed by the soil.",
        "prompt": "Nước mưa sau đó được đất hấp thụ.",
        "answer": "Rainwater is then absorbed by the soil."
      },
      {
        "id": 5,
        "structure": "As + S + V(s/es), S + V(s/es)",
        "explanation": "Thể hiện hai biến đổi đồng thời.",
        "example": "As the air cools, water vapour condenses.",
        "prompt": "Khi không khí nguội đi, hơi nước ngưng tụ.",
        "answer": "As the air cools, water vapour condenses."
      },
      {
        "id": 6,
        "structure": "S + V(s/es), after which + S + V(s/es)",
        "explanation": "Nối công đoạn này với công đoạn tiếp theo.",
        "example": "Water collects in lakes, after which it evaporates again.",
        "prompt": "Nước tích tụ trong các hồ, sau đó nó lại bốc hơi.",
        "answer": "Water collects in lakes, after which it evaporates again."
      },
      {
        "id": 7,
        "structure": "Eventually, S + V(s/es) + and + V(s/es)",
        "explanation": "Mô tả giai đoạn kết thúc và quay lại đầu chu trình.",
        "example": "Eventually, rainwater returns to rivers and enters the cycle again.",
        "prompt": "Cuối cùng, nước mưa quay trở lại các con sông và tiếp tục chu trình.",
        "answer": "Eventually, rainwater returns to rivers and enters the cycle again."
      },
      {
        "id": 8,
        "structure": "The cycle repeats when + S + V(s/es)",
        "explanation": "Nêu sự lặp lại của chu trình.",
        "example": "The cycle repeats when water evaporates again.",
        "prompt": "Chu trình lặp lại khi nước trên bề mặt tiếp tục bốc hơi.",
        "answer": "The cycle repeats when surface water evaporates again."
      }
    ],
    "construction": [
      {
        "id": 1,
        "structure": "S + V(s/es) + before + S + V(s/es)",
        "steps": [
          "Water → evaporate",
          "Water vapour → condense"
        ],
        "answer": "Water evaporates before water vapour condenses."
      },
      {
        "id": 2,
        "structure": "Once + S + V(s/es), S + V(s/es)",
        "steps": [
          "Water vapour → cool",
          "Vapour → form tiny droplets"
        ],
        "answer": "Once water vapour cools, it forms tiny droplets."
      },
      {
        "id": 3,
        "structure": "After + V-ing, S + V(s/es)",
        "steps": [
          "Water vapour → rise",
          "Water vapour → cool"
        ],
        "answer": "After rising into the atmosphere, water vapour cools."
      },
      {
        "id": 4,
        "structure": "S + is/are + then + V3",
        "steps": [
          "Rainwater → absorb by soil",
          "Water → flow underground"
        ],
        "answer": "Rainwater is then absorbed by the soil, and some of it flows underground."
      },
      {
        "id": 5,
        "structure": "As + S + V(s/es), S + V(s/es)",
        "steps": [
          "Air → cool",
          "Water vapour → condense"
        ],
        "answer": "As the air cools, water vapour condenses."
      },
      {
        "id": 6,
        "structure": "S + V(s/es), after which + S + V(s/es)",
        "steps": [
          "Water → collect in rivers",
          "Water → flow back to sea"
        ],
        "answer": "Water collects in rivers, after which it flows back to the sea."
      },
      {
        "id": 7,
        "structure": "Eventually, S + V(s/es) + and + V(s/es)",
        "steps": [
          "Rainwater → return to sea",
          "Water → enter cycle again"
        ],
        "answer": "Eventually, rainwater returns to the sea and enters the cycle again."
      },
      {
        "id": 8,
        "structure": "The cycle repeats when + S + V(s/es)",
        "steps": [
          "Surface water → evaporate again",
          "Water cycle → repeat"
        ],
        "answer": "The cycle repeats when surface water evaporates again."
      }
    ]
  },
  "life": {
    "title": "Life Cycle",
    "vi": "Vòng đời sinh vật",
    "subtitle": "Miêu tả các giai đoạn phát triển, trưởng thành và sinh sản",
    "source": "Bài thực hành bổ sung theo đặc trưng vòng đời sinh vật",
    "guided": [
      {
        "id": 1,
        "structure": "S + begins as + noun phrase",
        "explanation": "Giới thiệu giai đoạn đầu của vòng đời.",
        "example": "A butterfly begins its life as an egg.",
        "prompt": "Một con bướm bắt đầu vòng đời dưới dạng một quả trứng.",
        "answer": "A butterfly begins its life as an egg."
      },
      {
        "id": 2,
        "structure": "S + hatch(es) into + noun",
        "explanation": "Diễn đạt trứng nở thành ấu trùng hoặc nòng nọc.",
        "example": "The eggs hatch into tadpoles.",
        "prompt": "Trứng ếch nở thành những con nòng nọc.",
        "answer": "Frog eggs hatch into tadpoles."
      },
      {
        "id": 3,
        "structure": "During + noun phrase, S + V(s/es)",
        "explanation": "Miêu tả thay đổi ở một giai đoạn.",
        "example": "During this stage, the tadpole develops hind legs.",
        "prompt": "Trong giai đoạn này, nòng nọc mọc chân sau.",
        "answer": "During this stage, the tadpole develops hind legs."
      },
      {
        "id": 4,
        "structure": "As + S + V(s/es), S + V(s/es)",
        "explanation": "Mô tả hai thay đổi đồng thời.",
        "example": "As the tadpole grows, its tail becomes shorter.",
        "prompt": "Khi nòng nọc lớn lên, đuôi của nó trở nên ngắn hơn.",
        "answer": "As the tadpole grows, its tail becomes shorter."
      },
      {
        "id": 5,
        "structure": "After + V-ing, S + V(s/es)",
        "explanation": "Nối hai giai đoạn phát triển của cùng chủ thể.",
        "example": "After developing legs, the young frog moves onto land.",
        "prompt": "Sau khi mọc chân, ếch con bắt đầu di chuyển lên cạn.",
        "answer": "After developing legs, the young frog begins to move onto land."
      },
      {
        "id": 6,
        "structure": "S + gradually develops into + noun",
        "explanation": "Diễn đạt biến đổi thành sinh vật trưởng thành.",
        "example": "The caterpillar gradually develops into a butterfly.",
        "prompt": "Nòng nọc dần phát triển thành ếch trưởng thành.",
        "answer": "The tadpole gradually develops into an adult frog."
      },
      {
        "id": 7,
        "structure": "Once + S + has/have + V3, S + V(s/es)",
        "explanation": "Miêu tả sự việc xảy ra sau khi đạt một giai đoạn.",
        "example": "Once the butterfly has matured, it reproduces.",
        "prompt": "Một khi con ếch đã trưởng thành, nó sinh sản.",
        "answer": "Once the frog has matured, it reproduces."
      },
      {
        "id": 8,
        "structure": "The cycle begins again when + S + V(s/es)",
        "explanation": "Đóng vòng đời bằng giai đoạn sinh sản.",
        "example": "The cycle begins again when adult butterflies lay eggs.",
        "prompt": "Vòng đời bắt đầu lại khi những con ếch trưởng thành đẻ trứng.",
        "answer": "The cycle begins again when adult frogs lay eggs."
      }
    ],
    "construction": [
      {
        "id": 1,
        "structure": "S + begins as + noun phrase",
        "steps": [
          "Butterfly → begin life",
          "Butterfly → egg"
        ],
        "answer": "A butterfly begins its life as an egg."
      },
      {
        "id": 2,
        "structure": "S + hatch(es) into + noun",
        "steps": [
          "Frog eggs → hatch",
          "Tadpoles → emerge"
        ],
        "answer": "Frog eggs hatch into tadpoles."
      },
      {
        "id": 3,
        "structure": "During + noun phrase, S + V(s/es)",
        "steps": [
          "Tadpole → grow",
          "Tadpole → develop hind legs"
        ],
        "answer": "During this stage, the tadpole develops hind legs."
      },
      {
        "id": 4,
        "structure": "As + S + V(s/es), S + V(s/es)",
        "steps": [
          "Tadpole → grow",
          "Tail → become shorter"
        ],
        "answer": "As the tadpole grows, its tail becomes shorter."
      },
      {
        "id": 5,
        "structure": "After + V-ing, S + V(s/es)",
        "steps": [
          "Young frog → develop legs",
          "Young frog → move onto land"
        ],
        "answer": "After developing legs, the young frog moves onto land."
      },
      {
        "id": 6,
        "structure": "S + gradually develops into + noun",
        "steps": [
          "Tadpole → develop",
          "Adult frog → final stage"
        ],
        "answer": "The tadpole gradually develops into an adult frog."
      },
      {
        "id": 7,
        "structure": "Once + S + has/have + V3, S + V(s/es)",
        "steps": [
          "Frog → mature",
          "Frog → reproduce"
        ],
        "answer": "Once the frog has matured, it reproduces."
      },
      {
        "id": 8,
        "structure": "The cycle begins again when + S + V(s/es)",
        "steps": [
          "Adult frogs → lay eggs",
          "Life cycle → repeat"
        ],
        "answer": "The cycle begins again when adult frogs lay eggs."
      }
    ]
  }
};
