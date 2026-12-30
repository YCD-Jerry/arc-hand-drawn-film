# arc 3D

同一支片子，在 Blender 里重做一遍：501 帧、37 刀、字、雨、雪、蜜蜂都由 2D 的代码（`../film/arc2.js`）直接给出，所以两版逐帧同步。2D 原片没有改动。

**弧线为什么不动**：每个意象都是同一个球（半径 150 mm），相机对准球心，用镜头平移把画面抬上去。球怎么转，轮廓都是同一个圆。

```sh
pip install bpy numpy                    # Blender 5.3 的 Python 包，Python 3.13
node choreography.mjs                    # 2D 代码 -> choreography.json（改了 2D 才需要重跑）
python film3d.py --scale .33 --shots     # 每镜一张小样
python film3d.py                         # 全片 261 张画（一拍二），断了可接着跑
python assemble.py                       # -> out/arc3d.mp4
```

多开几个进程：`--part 0/2`、`--part 1/2`。只重画某几镜：删掉对应的 `out/d###.png`，再 `--keys moon,cat`。

| 文件 | 内容 |
|---|---|
| `choreography.mjs` | 用一张"只记录、不上色"的纸跑 2D 代码，导出每张画的笔画 |
| `kit3d.py` | 相机、网格、材质、灯光 |
| `worlds.py` | 38 个世界，每个一个函数 |
| `film3d.py` / `assemble.py` | 逐画渲染 / 按帧表合成 |
