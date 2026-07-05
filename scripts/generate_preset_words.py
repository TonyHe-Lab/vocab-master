#!/usr/bin/env python3
"""Generate presetWords.ts from structured vocabulary data."""

import json
import os

# ── Grade 4 Vocabulary ──
GRADE4 = [
    # (word, chinese, phonetic, root, example)
    ("pack", "收拾(行李);装", "/pæk/", "", "I pack my bag for school."),
    ("eraser", "橡皮", "/ɪˈreɪzər/", "", "Use an eraser to clean the board."),
    ("on duty", "值日", "/ɒn ˈdjuːti/", "", "I am on duty this week."),
    ("helpful", "有益的;有帮助的", "/ˈhelpfl/", "", "You are very helpful."),
    ("flap", "拍打", "/flæp/", "", "The bird flaps its wings."),
    ("wing", "翅膀", "/wɪŋ/", "", "Birds have two wings."),
    ("tie shoelaces", "系鞋带", "/taɪ ˈʃuːleɪsɪz/", "", "Please tie your shoelaces."),
    ("meatball", "肉丸", "/ˈmiːtbɔːl/", "", "I like meatballs for dinner."),
    ("vegetable", "蔬菜", "/ˈvedʒtəbl/", "", "Eat more vegetables to stay healthy."),
    ("hold on tight", "紧紧抓住", "/həʊld ɒn taɪt/", "", "Hold on tight to the rope."),
    ("snowy", "下雪的;多雪的", "/ˈsnəʊi/", "", "It is a snowy day."),
    ("hide-and-seek", "捉迷藏游戏", "/haɪd ən siːk/", "", "Let's play hide-and-seek."),
    ("move-and-freeze", "木头人游戏", "/muːv ən friːz/", "", "We played move-and-freeze in class."),
    ("throw sand bags", "丢沙包", "/θrəʊ sænd bæɡz/", "", "They throw sand bags for fun."),
    ("traffic", "交通", "/ˈtræfɪk/", "", "There is a lot of traffic today."),
    ("seahorse", "海马", "/ˈsiːhɔːrs/", "", "A seahorse lives in the ocean."),
    ("clownfish", "小丑鱼", "/ˈklaʊnfɪʃ/", "", "The clownfish is very cute."),
    ("housework", "家务", "/ˈhaʊswɜːrk/", "", "I help my mom with housework."),
    ("excited", "激动的;兴奋的", "/ɪkˈsaɪtɪd/", "", "I am excited about the trip."),
    ("upset", "难过的", "/ʌpˈset/", "", "He is upset because he lost his toy."),
    ("share", "分享", "/ʃer/", "", "Please share your snacks with me."),
    ("lake", "湖", "/leɪk/", "", "We swam in the lake."),
    ("shark", "鲨鱼", "/ʃɑːrk/", "", "A shark has sharp teeth."),
    ("dirty", "脏的", "/ˈdɜːrti/", "", "My hands are dirty."),
    ("goal", "目标;目的", "/ɡoʊl/", "", "My goal is to learn English."),
    ("plan", "计划;打算", "/plæn/", "", "We have a plan for the weekend."),
    ("player", "运动员;参赛选手", "/ˈpleɪər/", "", "He is a good basketball player."),
    ("be proud of", "为……自豪", "/biː praʊd ʌv/", "", "I am proud of you."),
    ("tomato", "番茄;西红柿", "/təˈmeɪtoʊ/", "", "I eat a tomato for lunch."),
    ("water vapour", "水蒸气", "/ˈwɔːtər ˈveɪpər/", "", "Water vapour rises from the pot."),
    ("become", "变成", "/bɪˈkʌm/", "", "The caterpillar will become a butterfly."),
    ("water drop", "水滴", "/ˈwɔːtər drɒp/", "", "A water drop falls from the sky."),
    ("chore", "日常事务", "/tʃɔːr/", "", "Doing the dishes is my chore."),
    ("give your seat", "让座", "/ɡɪv jɔːr siːt/", "", "Please give your seat to the old man."),
    ("scared", "害怕的;恐惧的", "/skerd/", "", "I am scared of the dark."),
    ("engineer", "工程师;设计师", "/ˌendʒɪˈnɪr/", "", "My uncle is an engineer."),
    ("writer", "作家", "/ˈraɪtər/", "write(写)", "She is a famous writer."),
    ("chef", "厨师", "/ʃef/", "", "The chef makes delicious food."),
    ("astronaut", "宇航员;航天员", "/ˈæstrənɔːt/", "astro(星)", "The astronaut flies to space."),
    ("spaceship", "(航天)飞船", "/ˈspeɪsʃɪp/", "space(空间)", "A spaceship travels to the moon."),
    ("difficult", "困难的;难做的", "/ˈdɪfɪkəlt/", "", "This question is difficult."),
    ("walk along", "沿着……走", "/wɔːk əˈlɔːŋ/", "", "Let's walk along the river."),
    ("museum", "博物馆", "/mjuˈziːəm/", "", "We visited the museum yesterday."),
    ("the Lantern Festival", "元宵节", "/ðə ˈlæntərn ˈfestɪvl/", "", "We eat tangyuan on the Lantern Festival."),
    ("celebrate", "庆祝;庆贺", "/ˈselɪbreɪt/", "", "Let's celebrate your birthday."),
    ("famous", "著名的;出名的", "/ˈfeɪməs/", "", "He is a famous singer."),
    ("sandwich", "三明治", "/ˈsænwɪtʃ/", "", "I had a sandwich for breakfast."),
    ("fish and chips", "炸鱼薯条", "/fɪʃ ən tʃɪps/", "", "I like fish and chips."),
    ("beef", "牛肉", "/biːf/", "", "We eat beef for dinner."),
    ("flour", "面粉", "/ˈflaʊər/", "", "We use flour to make bread."),
    ("buzz", "发出嗡嗡声", "/bʌz/", "", "The bee buzzes around."),
    ("soil", "土壤", "/sɔɪl/", "", "Plants grow in the soil."),
    ("seedling", "秧苗;幼苗", "/ˈsiːdlɪŋ/", "seed(种子)", "The seedling grows into a tree."),
    ("dead", "枯萎的", "/ded/", "", "The flower is dead."),
    ("free", "空闲的", "/friː/", "", "I am free this afternoon."),
    ("popular", "大众喜爱的;广受欢迎的", "/ˈpɒpjələr/", "popul(人)", "This song is very popular."),
    ("wonderful", "精彩的;令人高兴的", "/ˈwʌndərfl/", "wonder(惊奇)", "We had a wonderful time."),
    ("team", "(一起工作的)组", "/tiːm/", "", "Our team won the game."),
    ("sweep the floor", "扫地", "/swiːp ðə flɔːr/", "", "Please sweep the floor."),
    ("voice", "声音", "/vɔɪs/", "", "She has a beautiful voice."),
    ("helper", "帮手", "/ˈhelpər/", "help(帮助)", "You are a good helper."),
    ("heart", "心", "/hɑːrt/", "", "I love you with all my heart."),
    ("nothing", "没有什么;没有一件东西", "/ˈnʌθɪŋ/", "thing(东西)", "There is nothing in the box."),
    ("fresh", "清新的", "/freʃ/", "", "The air is fresh in the morning."),
    ("travel", "旅行", "/ˈtrævl/", "", "I want to travel around the world."),
    ("West Lake", "西湖", "/west leɪk/", "", "West Lake is very beautiful."),
    ("capital", "首都", "/ˈkæpɪtl/", "", "Beijing is the capital of China."),
    ("the Palace Museum", "故宫博物院", "/ðə ˈpæləs mjuˈziːəm/", "", "We visited the Palace Museum."),
    ("London", "伦敦", "/ˈlʌndən/", "", "London is a big city."),
    ("the Eiffel Tower", "埃菲尔铁塔", "/ðiː ˈaɪfl ˈtaʊər/", "", "The Eiffel Tower is in Paris."),
    ("Paris", "巴黎", "/ˈpærɪs/", "", "I want to go to Paris."),
    ("take part in", "参加", "/teɪk pɑːrt ɪn/", "", "Let's take part in the race."),
    ("stair", "楼梯", "/ster/", "", "Be careful on the stairs."),
    ("hurt", "(使)疼痛,受伤", "/hɜːrt/", "", "My leg hurts."),
    ("adult", "成年人", "/əˈdʌlt/", "", "An adult is older than a child."),
    ("must", "必须", "/mʌst/", "", "You must finish your homework."),
    ("safe", "处境(或情况)安全的", "/seɪf/", "", "Keep your money safe."),
    ("save", "挽救;救助", "/seɪv/", "", "The doctor will save the patient."),
    ("sports field", "运动场", "/spɔːrts fiːld/", "", "We play soccer on the sports field."),
    ("project", "学校的课题", "/ˈprɒdʒekt/", "ject(投,射)", "I am working on my science project."),
    ("bamboo", "竹子", "/ˌbæmˈbuː/", "", "Pandas eat bamboo."),
    ("art", "美术;艺术", "/ɑːrt/", "", "I like art class."),
    ("hometown", "家乡", "/ˈhoʊmtaʊn/", "home(家)+town(城镇)", "My hometown is very small."),
    ("India", "印度", "/ˈɪndiə/", "", "India is a country in Asia."),
    ("Africa", "非洲", "/ˈæfrɪkə/", "", "Lions live in Africa."),
    ("polar bear", "北极熊", "/ˈpoʊlər ber/", "", "A polar bear lives in the cold."),
    ("the North Pole", "北极", "/ðə nɔːrθ poʊl/", "", "It is very cold at the North Pole."),
    ("invitation", "(口头或书面的)邀请", "/ˌɪnvɪˈteɪʃn/", "vit(看)", "I got an invitation to the party."),
    ("tradition", "传统", "/trəˈdɪʃn/", "", "Eating dumplings is a tradition."),
    ("bridge", "桥", "/brɪdʒ/", "", "We walk across the bridge."),
    ("amazing", "令人大为惊奇的", "/əˈmeɪzɪŋ/", "", "The view is amazing."),
    ("out of power", "没电", "/aʊt ʌv ˈpaʊər/", "", "My phone is out of power."),
    ("fly south", "往南飞", "/flaɪ saʊθ/", "", "Birds fly south for winter."),
    ("golden", "金色的", "/ˈɡoʊldən/", "gold(金)", "The sun is golden in the morning."),
    ("worker", "工作者", "/ˈwɜːrkər/", "work(工作)", "My dad is a hard worker."),
    ("menu", "菜单", "/ˈmenjuː/", "", "Let's look at the menu."),
    ("energy", "能量", "/ˈenərdʒi/", "", "I have lots of energy today."),
    ("protein", "蛋白质", "/ˈproʊtiːn/", "", "Eggs have lots of protein."),
    ("vitamin", "维生素", "/ˈvaɪtəmɪn/", "", "Eat fruit for vitamins."),
    ("photographer", "摄影师", "/fəˈtɒɡrəfər/", "photo(光)+graph(写)", "A photographer takes pictures."),
    ("France", "法国", "/fræns/", "", "France is a beautiful country."),
    ("honest", "诚实的;正直的", "/ˈɒnɪst/", "", "Be honest and tell the truth."),
    ("tell the truth", "说真话", "/tel ðə truːθ/", "", "Always tell the truth."),
    ("empty", "空的", "/ˈempti/", "", "The bottle is empty."),
    ("pot", "罐;壶;锅", "/pɒt/", "", "I cook soup in a pot."),
    ("weather report", "气象报告", "/ˈweðər rɪˈpɔːrt/", "", "I watch the weather report every day."),
    ("degree", "度(温度单位)", "/dɪˈɡriː/", "", "It is 20 degrees today."),
    ("weather reporter", "天气预报员", "/ˈweðər rɪˈpɔːrtər/", "", "The weather reporter says it will rain."),
    ("lamb", "小羊", "/læm/", "", "A baby sheep is called a lamb."),
    ("hurry", "赶快;急忙(做某事)", "/ˈhʌri/", "", "Hurry up, we are late."),
    ("flag raising", "升旗", "/flæɡ ˈreɪzɪŋ/", "", "We have a flag raising ceremony."),
    ("PE", "体育(课)", "/piː iː/", "", "I have PE class this afternoon."),
    ("Science", "科学;自然科学", "/ˈsaɪəns/", "", "I like science class."),
    ("subject", "科目", "/ˈsʌbdʒɪkt/", "ject(投,射)", "Math is my favorite subject."),
    ("mother tongue", "母语", "/ˈmʌðər tʌŋ/", "", "Chinese is my mother tongue."),
    ("first-aid kit", "急救箱", "/ˌfɜːrst ˈeɪd kɪt/", "", "Keep a first-aid kit at home."),
    ("go-bag", "应急隔离包", "/ˈɡoʊ bæɡ/", "", "We have a go-bag for emergencies."),
    ("carry away", "带走", "/ˈkæri əˈweɪ/", "", "The wind carries away the leaves."),
    ("country", "国家", "/ˈkʌntri/", "", "China is a big country."),
    ("tip", "指点;实用的提示", "/tɪp/", "", "Here is a tip for you."),
    ("thumb", "拇指", "/θʌm/", "", "I hurt my thumb."),
    ("fingertip", "指尖", "/ˈfɪŋɡətɪp/", "finger(手指)+tip(尖端)", "Touch your fingertips together."),
    ("advice", "建议", "/ədˈvaɪs/", "", "I need your advice."),
    ("stomach ache", "肚子痛;腹痛", "/ˈstʌmək eɪk/", "", "I have a stomach ache."),
    ("metro", "地铁", "/ˈmetroʊ/", "", "I take the metro to school."),
    ("watch your step", "注意脚下", "/wɒtʃ jɔːr step/", "", "Watch your step, the floor is wet."),
    ("mind your head", "当心碰头", "/maɪnd jɔːr hed/", "", "Mind your head when you go in."),
    ("boat trip", "乘船旅行", "/boʊt trɪp/", "", "We had a boat trip on the lake."),
    ("waterfall", "瀑布", "/ˈwɔːtərfɔːl/", "water(水)+fall(落下)", "The waterfall is beautiful."),
]

# ── Grade 3 Vocabulary ──
GRADE3 = [
    ("pack", "收拾(行李);装(箱)", "/pæk/", "", "Let's pack our bags."),
    ("eraser", "橡皮", "/ɪˈreɪzər/", "", "I have a white eraser."),
    ("on duty", "值日", "/ɒn ˈdjuːti/", "", "Are you on duty today?"),
    ("helpful", "有益的;有帮助的", "/ˈhelpfl/", "", "Thank you, you are helpful."),
    ("hill", "山丘;小山", "/hɪl/", "", "We climbed the hill."),
    ("flap", "拍打", "/flæp/", "", "The bird flaps its wings."),
    ("wing", "翅膀", "/wɪŋ/", "", "The butterfly has two wings."),
    ("wash", "洗", "/wɒʃ/", "", "Please wash your hands."),
    ("tie shoelaces", "系鞋带", "/taɪ ˈʃuːleɪsɪz/", "", "Can you tie your shoelaces?"),
    ("lunch", "午餐;午饭", "/lʌntʃ/", "", "I eat lunch at 12 o'clock."),
    ("meatball", "肉丸", "/ˈmiːtbɔːl/", "", "Mom made meatballs for dinner."),
    ("vegetable", "蔬菜", "/ˈvedʒtəbl/", "", "Eat your vegetables."),
    ("hold on tight", "紧紧抓住", "/həʊld ɒn taɪt/", "", "Hold on tight on the bus."),
    ("be careful", "小心;注意", "/biː ˈkerfl/", "", "Be careful crossing the street."),
    ("snowy", "下雪的;多雪的", "/ˈsnəʊi/", "", "We play in snowy weather."),
    ("hide-and-seek", "捉迷藏游戏", "/haɪd ən siːk/", "", "I love hide-and-seek."),
    ("move-and-freeze", "木头人游戏", "/muːv ən friːz/", "", "Let's play move-and-freeze."),
    ("throw sandbags", "丢沙包", "/θrəʊ ˈsændbæɡz/", "", "We throw sandbags in PE class."),
    ("traffic", "交通", "/ˈtræfɪk/", "", "There is too much traffic."),
    ("brush my teeth", "刷牙", "/brʌʃ maɪ tiːθ/", "", "I brush my teeth every morning."),
    ("breakfast", "早餐;早饭", "/ˈbrekfəst/", "", "I have milk for breakfast."),
    ("seahorse", "海马", "/ˈsiːhɔːrs/", "", "Look at the seahorse in the sea."),
    ("dolphin", "海豚", "/ˈdɒlfɪn/", "", "A dolphin is very smart."),
    ("clownfish", "小丑鱼", "/ˈklaʊnfɪʃ/", "", "A clownfish is orange and white."),
    ("grape", "葡萄", "/ɡreɪp/", "", "I like to eat grapes."),
    ("feed the cows", "喂奶牛", "/fiːd ðə kaʊz/", "", "We feed the cows on the farm."),
    ("see a film", "看电影", "/siː ə fɪlm/", "", "Let's see a film tonight."),
    ("visit Grandma and Grandpa", "看望爷爷奶奶", "/ˈvɪzɪt ˈɡrænmɑː ən ˈɡrænpɑː/", "", "We visit Grandma and Grandpa on Sunday."),
    ("housework", "家务", "/ˈhaʊswɜːrk/", "", "I help with housework."),
    ("tidy", "整理", "/ˈtaɪdi/", "", "Please tidy your room."),
    ("do the dishes", "洗碗碟", "/duː ðə ˈdɪʃɪz/", "", "I do the dishes after dinner."),
    ("excited", "激动的;兴奋的", "/ɪkˈsaɪtɪd/", "", "I am excited about the game."),
    ("upset", "难过的", "/ʌpˈset/", "", "She is upset because she lost."),
    ("share", "分享", "/ʃer/", "", "Let's share the candy."),
    ("pond", "池塘;水池", "/pɒnd/", "", "Ducks swim in the pond."),
    ("lake", "湖", "/leɪk/", "", "The lake is very calm."),
    ("shark", "鲨鱼", "/ʃɑːrk/", "", "A shark is a big fish."),
    ("before", "在……前", "/bɪˈfɔːr/", "", "Wash your hands before eating."),
    ("dirty", "脏的", "/ˈdɜːrti/", "", "The floor is dirty."),
    ("sports", "运动", "/spɔːrts/", "", "I like sports."),
    ("goal", "目标;目的", "/ɡoʊl/", "", "Score a goal in the game."),
    ("plan", "计划;打算", "/plæn/", "", "We made a plan."),
    ("follow", "跟随;跟着", "/ˈfɒloʊ/", "", "Follow me, please."),
    ("use the computer", "使用电脑", "/juːz ðə kəmˈpjuːtər/", "", "I use the computer to study."),
    ("player", "运动员;参赛选手", "/ˈpleɪər/", "", "He is a soccer player."),
    ("be proud of", "为……自豪", "/biː praʊd ʌv/", "", "I am proud of my little brother."),
    ("garden", "花园;果园;菜园", "/ˈɡɑːrdn/", "", "Flowers are in the garden."),
    ("tomato", "番茄;西红柿", "/təˈmeɪtoʊ/", "", "I like tomato soup."),
    ("water vapour", "水蒸气", "/ˈwɔːtər ˈveɪpər/", "", "Steam is water vapour."),
    ("from", "从……起;来自", "/frəm/", "", "I am from China."),
    ("become", "变成", "/bɪˈkʌm/", "", "The seed will become a flower."),
    ("water drop", "水滴", "/ˈwɔːtər drɒp/", "", "A water drop falls down."),
    ("chore", "日常事务", "/tʃɔːr/", "", "Feeding the dog is a chore."),
    ("give your seat", "让座", "/ɡɪv jɔːr siːt/", "", "Give your seat to the elderly."),
    ("Excuse me", "劳驾", "/ɪkˈskjuːz miː/", "", "Excuse me, where is the station?"),
    ("scared", "害怕的;恐惧的", "/skerd/", "", "I am scared of the dark."),
    ("unhappy", "不快乐的;悲伤的", "/ʌnˈhæpi/", "happy(快乐)+un-(不)", "He looks unhappy today."),
    ("job", "工作;职业", "/dʒɒb/", "", "My dad has a job."),
    ("brave", "勇敢的", "/breɪv/", "", "Be brave, you can do it."),
    ("driver", "驾驶员;司机", "/ˈdraɪvər/", "drive(驾驶)", "The bus driver is friendly."),
    ("police officer", "警察;警员", "/pəˈliːs ˈɒfɪsər/", "", "A police officer helps people."),
    ("engineer", "工程师;设计师", "/ˌendʒɪˈnɪr/", "", "My uncle is an engineer."),
    ("writer", "作家", "/ˈraɪtər/", "write(写)", "The writer writes books."),
    ("doctor", "医生", "/ˈdɒktər/", "", "The doctor checks my health."),
    ("chef", "厨师", "/ʃef/", "", "A chef cooks delicious food."),
    ("astronaut", "宇航员;航天员", "/ˈæstrənɔːt/", "astro(星)", "An astronaut goes to space."),
    ("spaceship", "(航天)飞船", "/ˈspeɪsʃɪp/", "space(空间)", "The spaceship is flying high."),
    ("difficult", "困难的;难做的", "/ˈdɪfɪkəlt/", "", "Math is a little difficult."),
    ("find the way", "找到路", "/faɪnd ðə weɪ/", "", "Can you find the way home?"),
    ("walk along", "沿着……走", "/wɔːk əˈlɔːŋ/", "", "Let's walk along the street."),
    ("museum", "博物馆", "/mjuˈziːəm/", "", "We saw dinosaurs in the museum."),
    ("stay", "停留;待", "/steɪ/", "", "Stay here and wait for me."),
    ("phone", "电话", "/foʊn/", "", "I have a new phone."),
    ("lost", "迷路", "/lɔːst/", "", "I am lost in the city."),
    ("call", "打电话叫", "/kɔːl/", "", "Please call me later."),
    ("special", "特别的", "/ˈspeʃl/", "speci(种类)", "Today is a special day."),
    ("the Double Ninth Festival", "重阳节", "/ðə ˈdʌbl naɪnθ ˈfestɪvl/", "", "We climb mountains on the Double Ninth Festival."),
    ("the Lantern Festival", "元宵节", "/ðə ˈlæntərn ˈfestɪvl/", "", "We watch lanterns on the Lantern Festival."),
    ("celebrate", "庆祝;庆贺", "/ˈselɪbreɪt/", "", "We celebrate my birthday."),
    ("holiday", "假期", "/ˈhɒlədeɪ/", "", "Summer holiday is fun."),
    ("dragon dance", "舞龙表演", "/ˈdræɡən dæns/", "", "We watch a dragon dance on New Year."),
    ("famous", "著名的;出名的", "/ˈfeɪməs/", "", "He is a famous singer."),
    ("sandwich", "三明治", "/ˈsænwɪtʃ/", "", "I eat a sandwich for lunch."),
    ("different", "不同的;有区别的", "/ˈdɪfrənt/", "", "We have different toys."),
    ("beef", "牛肉", "/biːf/", "", "I like beef noodles."),
    ("flour", "面粉", "/ˈflaʊər/", "", "We make bread with flour."),
    ("far", "远", "/fɑːr/", "", "The school is far from here."),
    ("play volleyball", "打排球", "/pleɪ ˈvɒlibɔːl/", "", "Let's play volleyball."),
    ("healthy", "健康的;健壮的", "/ˈhelθi/", "", "Eat well to stay healthy."),
    ("both", "两者都", "/boʊθ/", "", "Both of my parents are teachers."),
    ("win", "获胜", "/wɪn/", "", "I want to win the game."),
    ("bookshelf", "书架", "/ˈbʊkʃelf/", "book(书)+shelf(架子)", "Put the book on the bookshelf."),
    ("storybook", "儿童故事书", "/ˈstɔːribʊk/", "story(故事)+book(书)", "I read a storybook every night."),
    ("buzz", "发出嗡嗡声", "/bʌz/", "", "The bee buzzes near the flower."),
    ("soil", "土壤", "/sɔɪl/", "", "The plant grows in soil."),
    ("dead", "枯萎的", "/ded/", "", "The leaf is dead."),
    ("hobby", "业余爱好", "/ˈhɒbi/", "", "My hobby is reading."),
    ("free", "空闲的", "/friː/", "", "Are you free on Saturday?"),
    ("popular", "大众喜爱的;广受欢迎的", "/ˈpɒpjələr/", "popul(人)", "This game is very popular."),
    ("wonderful", "精彩的;令人高兴的", "/ˈwʌndərfl/", "wonder(惊奇)", "It's a wonderful day."),
    ("team", "(一起工作的)组", "/tiːm/", "", "Our team works together."),
    ("sweep the floor", "扫地", "/swiːp ðə flɔːr/", "", "I sweep the floor every day."),
    ("helper", "帮手", "/ˈhelpər/", "help(帮助)", "You are a great helper."),
    ("heart", "心", "/hɑːrt/", "", "I love you with my heart."),
    ("nothing", "没有什么;没有一件东西", "/ˈnʌθɪŋ/", "thing(东西)", "There is nothing in the bag."),
    ("fresh", "清新的", "/freʃ/", "", "The air is fresh in the park."),
    ("travel", "旅行", "/ˈtrævl/", "", "I want to travel to Beijing."),
    ("plane", "飞机", "/pleɪn/", "", "I go to Shanghai by plane."),
    ("West Lake", "西湖", "/west leɪk/", "", "West Lake is in Hangzhou."),
    ("capital", "首都", "/ˈkæpɪtl/", "", "Beijing is the capital of China."),
    ("the Palace Museum", "故宫博物院", "/ðə ˈpæləs mjuˈziːəm/", "", "I visited the Palace Museum last year."),
    ("city", "城市", "/ˈsɪti/", "", "I live in a big city."),
    ("London", "伦敦", "/ˈlʌndən/", "", "London is a famous city."),
    ("the Eiffel Tower", "埃菲尔铁塔", "/ðiː ˈaɪfl ˈtaʊər/", "", "I want to see the Eiffel Tower."),
    ("Paris", "巴黎", "/ˈpærɪs/", "", "Paris is the capital of France."),
    ("Postcard", "明信片", "/ˈpoʊstkɑːrd/", "post(邮政)+card(卡片)", "I sent a postcard to my friend."),
    ("show thanks", "表示感谢", "/ʃoʊ θæŋks/", "", "We show thanks to our teacher."),
    ("take part in", "参加", "/teɪk pɑːrt ɪn/", "", "I take part in the singing contest."),
    ("firefighter", "消防队员", "/ˈfaɪərfaɪtər/", "fire(火)+fight(战斗)", "A firefighter puts out fires."),
    ("put out the fire", "灭火", "/pʊt aʊt ðə ˈfaɪər/", "", "The fireman put out the fire."),
    ("swimming pool", "游泳池", "/ˈswɪmɪŋ puːl/", "", "We swim in the swimming pool."),
    ("stair", "楼梯", "/ster/", "", "Go up the stairs to your room."),
    ("hurt", "(使)疼痛,受伤", "/hɜːrt/", "", "My knee hurts."),
    ("adult", "成年人", "/əˈdʌlt/", "", "An adult can drive a car."),
    ("must", "必须", "/mʌst/", "", "You must wear a seatbelt."),
    ("safe", "处境(或情况)安全的", "/seɪf/", "", "Keep your toys safe."),
    ("near", "在……附近;靠近", "/nɪr/", "", "The school is near my home."),
    ("save", "挽救;救助", "/seɪv/", "", "The fireman saves the cat."),
]


def parse_root(root_str):
    """Parse root string like 'write(写)' or 'home(家)+town(城镇)' into EtymologyPart list."""
    if not root_str or root_str.strip() == '' or root_str.strip() == '-':
        return []
    
    parts = []
    # Split by +
    segments = root_str.split('+')
    for seg in segments:
        seg = seg.strip()
        if '(' in seg and ')' in seg:
            root_part = seg[:seg.index('(')].strip()
            meaning = seg[seg.index('(')+1:seg.index(')')].strip()
            parts.append({
                'type': 'root',
                'part': root_part,
                'meaning': meaning,
                'origin': '英语',
            })
    return parts


def escape_ts_str(s):
    """Escape a string for TypeScript."""
    return s.replace('\\', '\\\\').replace("'", "\\'")


def generate():
    output_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'data')
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, 'presetWords.ts')
    
    # Combine all words, track which grade each belongs to
    seen = {}  # word -> set of grades
    for w, c, p, r, e in GRADE4:
        key = w.lower()
        if key not in seen:
            seen[key] = {'word': w, 'chinese': c, 'phonetic': p, 'root': r, 'example': e, 'grades': set()}
        seen[key]['grades'].add(4)
    
    for w, c, p, r, e in GRADE3:
        key = w.lower()
        if key not in seen:
            seen[key] = {'word': w, 'chinese': c, 'phonetic': p, 'root': r, 'example': e, 'grades': set()}
        seen[key]['grades'].add(3)
    
    # Write TypeScript file
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write("""/**
 * Preset vocabulary data — Grade 3 & Grade 4 supplementary words.
 * Auto-generated by scripts/generate_preset_words.py
 * DO NOT EDIT MANUALLY.
 */

import type { WordEntry, Phonetic, Definition, EtymologyPart } from '../types'
import { getEmojiForWord, getColorSeedForWord } from '../lib/wordArt'

interface PresetWord {
  word: string
  chinese: string
  phonetic: string
  root: string
  example: string
  grades: number[]
}

const rawWords: PresetWord[] = [
""")
        
        entries = sorted(seen.values(), key=lambda x: x['word'].lower())
        for entry in entries:
            w = escape_ts_str(entry['word'])
            c = escape_ts_str(entry['chinese'])
            p = escape_ts_str(entry['phonetic'])
            r = escape_ts_str(entry['root'])
            e = escape_ts_str(entry['example'])
            grades = sorted(entry['grades'])
            grades_str = str(grades).replace('[', '[').replace(']', ']') if len(grades) == 1 else f'[{grades[0]}, {grades[1]}]' if len(grades) == 2 else str(grades)
            # Use Python array representation
            grades_str = json.dumps(grades)
            f.write(f"  {{ word: '{w}', chinese: '{c}', phonetic: '{p}', root: '{r}', example: '{e}', grades: {grades_str} }},\n")
        
        f.write("""]

function parseRoot(rootStr: string): EtymologyPart[] {
  if (!rootStr || rootStr.trim() === '' || rootStr.trim() === '-') return []
  
  const parts: EtymologyPart[] = []
  const segments = rootStr.split('+')
  for (const seg of segments) {
    const trimmed = seg.trim()
    const match = trimmed.match(/^(.+?)\\((.+?)\\)$/)
    if (match) {
      parts.push({
        type: 'root',
        part: match[1].trim(),
        meaning: match[2].trim(),
        origin: '英语',
      })
    }
  }
  return parts
}

export function generatePresetWords(): WordEntry[] {
  return rawWords.map((pw, i) => ({
    id: `preset-${i}`,
    word: pw.word,
    phonetics: [{ text: pw.phonetic }] as Phonetic[],
    definitions: [{
      partOfSpeech: '',
      meanings: [pw.chinese],
      examples: [],
    }] as Definition[],
    etymology: parseRoot(pw.root),
    etymologyNote: '',
    exampleSentence: pw.example,
    exampleTranslation: pw.chinese,
    emoji: getEmojiForWord(pw.word),
    colorSeed: getColorSeedForWord(pw.word),
    mastered: false,
    createdAt: Date.now(),
  }))
}

export function getPresetWordCount(): number {
  return rawWords.length
}

export function getPresetWordsByGrade(grade: number): WordEntry[] {
  return rawWords
    .filter(pw => pw.grades.includes(grade))
    .map((pw, i) => ({
      id: `preset-g${grade}-${i}`,
      word: pw.word,
      phonetics: [{ text: pw.phonetic }] as Phonetic[],
      definitions: [{
        partOfSpeech: '',
        meanings: [pw.chinese],
        examples: [],
      }] as Definition[],
      etymology: parseRoot(pw.root),
      etymologyNote: '',
      exampleSentence: pw.example,
      exampleTranslation: pw.chinese,
      emoji: getEmojiForWord(pw.word),
      colorSeed: getColorSeedForWord(pw.word),
      mastered: false,
      createdAt: Date.now(),
    }))
}
""")
    
    print(f"Generated {output_path} with {len(entries)} unique words")
    # Count by grade
    g3 = sum(1 for e in entries if 3 in e['grades'])
    g4 = sum(1 for e in entries if 4 in e['grades'])
    both = sum(1 for e in entries if 3 in e['grades'] and 4 in e['grades'])
    print(f"  Grade 3 only: {g3 - both}")
    print(f"  Grade 4 only: {g4 - both}")
    print(f"  Both grades: {both}")
    print(f"  Total unique: {len(entries)}")


if __name__ == '__main__':
    generate()
