# Photos with Indian office chairs

The client wants the chairs on the site to look like the ones in Indian offices, not imported designer chairs. These prompts replace every photo that shows chairs. Make them in ChatGPT, download at full size, and save them in this folder with the file names shown. Send them over and I will swap them into the website and the catalogue.

**What "Indian office chairs" means in every prompt:** the chairs sold by Godrej Interio, Featherlite and local makers for Indian offices:
- Black or grey mesh mid-back chairs with fixed plastic arms and a black nylon five-star base
- Black PU-leather executive high-back chairs with stitched cushions and chrome arms
- Visitor chairs on a chrome cantilever frame with a black PU seat
- Plain modular workstations with grey pin-up partitions and a laminate top

Do not show luxury designer chairs (no Herman Miller or Aeron look), no Scandinavian lounge furniture, no plants on every desk.

---

## 1. The hero room (most important)

### After (save as `room-after.png`)

```
Create a photorealistic wide landscape photograph (3:2) of a typical mid-size corporate office floor in Bengaluru, India, as it really looks: a real working Indian office, not a showroom or a design magazine. Natural daylight from windows with vertical blinds, white ceiling with square LED panels, light grey vitrified tile floor.

Furniture, all common Indian office furniture from brands like Godrej Interio and Featherlite:
- Left and centre: two rows of plain modular workstations with grey fabric pin-up partitions and light wood laminate tops. At each desk a black mesh mid-back office chair with fixed black plastic arms and a black nylon five-star base on castors. A grey metal three-drawer pedestal under each desk.
- Right foreground: a small waiting area with a black PU-leather three-seater office sofa, a black PU-leather executive high-back chair, and two visitor chairs on chrome cantilever frames with black seats, around a low glass-top centre table.
- Back wall: a glass cabin with a black PU-leather executive high-back chair behind a desk.

Everything is clean, upright, in good condition. Camera at standing eye level, 24 mm lens, everything sharp.
No people. No text, no logos, no signs, no screens with text, no watermarks.
```

### Before (save as `room-before.png`)

Upload `room-after.png`, then paste:

```
Edit the attached photo. Same photograph, same camera position, a few years earlier when the furniture was worn out. Keep the framing, light, walls, floor and the position of every piece exactly the same. Do not move, add or remove anything.

Change only the condition:
1. The black PU-leather sofa: leather cracked and peeling on the seat and arms, the foam showing at one corner.
2. The executive high-back chair: PU leather peeling in flakes on the backrest and arms.
3. One mesh chair at a workstation: seat sunk all the way down (broken gas lift).
4. Another mesh chair: torn seat fabric with yellow foam showing.
5. One pedestal: top drawer pulled out, crooked, hanging off its runner.
6. One visitor chair: seat cover torn.
7. A light layer of dust and faded fabric overall.

The result must line up pixel for pixel with the original.
```

---

## 2. What we fix: four before/after pairs (square 1:1)

Make the after photo first, then attach it and ask for the before, the same way as before.

### After photo (swap in the item)

```
Create a photorealistic square (1:1) photograph of ONE piece of Indian office furniture in a typical Bengaluru office: light grey vitrified tile floor, a plain white wall, a workstation partition softly blurred behind. Soft daylight, 50 mm lens, eye level, the piece filling about 70% of the frame. Real materials, no CGI look. It is freshly repaired: clean, upright, every part working. No people, no text, no logos.

The piece: [ITEM]
```

| Item to paste | Save as |
|---|---|
| `a black mesh mid-back office chair with fixed black plastic arms and a black nylon five-star base, the kind sold by Godrej Interio or Featherlite` | `in-chair-after.png` |
| `a black PU-leather three-seater office reception sofa with chrome legs` | `in-sofa-after.png` |
| `a black PU-leather executive high-back office chair with stitched cushions and chrome arms` | `in-exec-after.png` |
| `a modular workstation with a light wood laminate top, a grey fabric pin-up partition and a grey metal three-drawer pedestal under it` | `in-desk-after.png` |

### Before photo (attach the matching after photo)

```
Edit the attached photo. Keep exactly the same camera position, framing, lighting and background. Change only the condition of the furniture so it looks years old and damaged: [DAMAGE]. The result must line up with the original.
```

| Damage to paste | Save as |
|---|---|
| `seat fabric torn with yellow foam showing, one arm pad cracked, one castor missing, the seat sunk low` | `in-chair-before.png` |
| `PU leather cracked and peeling in flakes on the seat cushions and arms, one cushion sagging` | `in-sofa-before.png` |
| `PU leather peeling in large flakes on the backrest, headrest and arms, the seat cushion split` | `in-exec-before.png` |
| `laminate edge chipped and peeling, partition fabric stained and torn, the top pedestal drawer hanging off its runner` | `in-desk-before.png` |

---

## Tips

- If ChatGPT gives a fancy designer chair, reply: "Make it a plain Indian office chair like Godrej Interio or Featherlite sell. Black mesh, fixed plastic arms, black nylon base."
- If it moves things in a before photo, reply: "Keep the composition identical to the original. Only change the damage."
