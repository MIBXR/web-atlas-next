import ast
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
upstream = root / "source/upstream"
guide = (upstream / "README.md").read_text("utf8")
module = ast.parse((upstream / "palettes.py").read_text("utf8"))
tables = next(node.value for node in module.body if isinstance(node, ast.Assign) and node.targets[0].id == "MET_PALETTES")
titles = {
    "Archambault": "女子礼服与配饰", "Austria": "三王来朝", "Benedictus": "装饰纹样集",
    "Cassatt1": "一杯茶", "Cassatt2": "窗前的丁香", "Cross": "内格尔角", "Degas": "舞台上的芭蕾排练",
    "Demuth": "我在金色中看见数字五", "Derain": "威斯敏斯特宫", "Egypt": "法老与伊西斯",
    "Gauguin": "布列塔尼的农庄", "Greek": "陶制双耳瓶", "Hiroshige": "矢桥归帆",
    "Hokusai1": "权中纳言定家", "Hokusai2": "信州诹访湖", "Hokusai3": "美浓养老瀑布",
    "Homer1": "新田里的老兵", "Homer2": "百慕大的花园与平房", "Ingres": "布罗意公主",
    "Isfahan1": "礼拜壁龛", "Isfahan2": "花园雅集", "Java": "爪哇裙装", "Johnson": "吉特巴舞之五",
    "Juarez": "基督下葬", "Kandinsky": "小世界之四", "Klimt": "梅达·普里马韦西",
    "Lakota": "拉科塔长裙", "Manet": "泛舟", "Monet": "睡莲池上的桥", "Moreau": "俄狄浦斯与斯芬克斯",
    "Morgenstern": "少女峰、僧侣峰与艾格峰", "Nattier": "化身狄安娜的贝热雷夫人", "Navajo": "纳瓦霍披肩",
    "NewKingdom": "蓝绘野山羊双耳瓶", "Nizami": "学校里的莱拉与马杰农", "OKeeffe1": "远方，近旁",
    "OKeeffe2": "红黄山崖", "Paquin": "晚礼服", "Peru1": "飞翼跑者耳饰", "Peru2": "对鱼纹上衣",
    "Pillement": "风暴中的海难", "Pissaro": "洗衣妇习作", "Redon": "潘多拉", "Renoir": "花园里的妮妮",
    "Signac": "马赛圣母院", "Tam": "龙袍", "Tara": "王公检阅骏马", "Thomas": "形式与色彩",
    "Tiepolo": "巴尔巴罗家族的荣耀", "Troy": "爱的宣言", "Tsimshian": "头饰前板",
    "VanGogh1": "柏树", "VanGogh2": "戴草帽的自画像", "VanGogh3": "学步，临摹米勒",
    "Veronese": "爱神撮合战神与维纳斯", "Wissing": "女子肖像"
}
rows = []
for palette in tables.keywords:
    name = palette.arg
    colors = {prop.arg: ast.literal_eval(prop.value) for prop in palette.value.keywords}
    row = {"name": name, "title": titles.get(name, "色彩构成"), "colors": colors["colors"], "friendly": colors["colorblind"]}
    section = re.search(r"^### " + name + r"\s*\n!\[.*?\n(?:- )?(.*?), \[Link\]\((.*?)\)", guide, re.M)
    if section:
        row["label"] = section[1]
        match = re.search(r"search/(\d+)", section[2])
        if match:
            number = match[1]
            row["id"] = number
            source = upstream / f"{number}.json"
            if source.exists():
                obj = json.loads(source.read_bytes())
                row.update(image=f"assets/{number}.jpg", label=obj["title"], artist=obj["artistDisplayName"] or obj["culture"], date=obj["objectDate"], credit=obj["creditLine"])
    rows.append(row)

(root / "demo/palettes.js").write_text("export default [\n" + ",\n".join("  " + json.dumps(row, ensure_ascii=False) for row in rows) + "\n];\n", encoding="utf8", newline="\n")
