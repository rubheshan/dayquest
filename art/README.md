# The crayon box

Every drawing in DayQuest is made here, by our own code. Nothing is downloaded or copied from elsewhere.

`crayon.py` imitates wax on rough paper. Wax sticks to the high points of the paper, so light pressure leaves speckles. On top of that it scribbles in strokes, wobbles its lines and goes over them twice.

| File | What it draws |
|---|---|
| `crayon.py` | The crayon: `fill`, `shade`, `line`, `face`, `blush` |
| `pictures.py` | Things and people a child can tap |
| `world.py` | Skies, hills, towns, suns, buttons, tiles, marks |
| `draw.py` | Saves them to `src/assets/art` |

The app only needs the saved images. You need Python only to change a drawing.

## Add or change a drawing

```bash
python3 -m venv art/.venv && art/.venv/bin/pip install -r art/requirements.txt
```

```bash
art/.venv/bin/python art/draw.py cup
```

1. Write a function in `pictures.py` and add it to `PICTURES`.
2. Run `draw.py` with its name.
3. Use that name as a `picture` in the mission content.

## House style

- Chubby, uneven shapes. Nothing is perfectly straight or round.
- A cocoa outline, never black.
- Friendly things have a small face, set low and wide apart.
- Hands, feet and presents have no face. It would confuse the question.
- Colours come from the list at the top of `pictures.py`.
- Nothing moves. Movement can be distressing for some children.
