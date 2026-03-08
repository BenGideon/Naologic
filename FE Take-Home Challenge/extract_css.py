import zipfile
import json
import os

sketch_file = "FE Take-Home Challenge.sketch"

# ── Color helpers ──────────────────────────────────────────────────────────────

def rgba_from_sketch_color(color):
    if not color:
        return None
    r = int(color.get("red", 0) * 255)
    g = int(color.get("green", 0) * 255)
    b = int(color.get("blue", 0) * 255)
    a = round(color.get("alpha", 1), 2)
    if a == 1:
        return f"rgb({r}, {g}, {b})"
    return f"rgba({r}, {g}, {b}, {a})"

def hex_from_sketch_color(color):
    if not color:
        return None
    r = int(color.get("red", 0) * 255)
    g = int(color.get("green", 0) * 255)
    b = int(color.get("blue", 0) * 255)
    a = color.get("alpha", 1)
    h = f"#{r:02x}{g:02x}{b:02x}"
    if a < 1:
        h += f"{int(a*255):02x}"
    return h

# ── Resizing constraint decoder ───────────────────────────────────────────────

def decode_resizing_constraint(value):
    """Decode Sketch's resizingConstraint bitmask into human-readable pins.

    Sketch uses a 6-bit bitmask (stored as int 0-63):
      bit 0 (1)  = right edge is FLEXIBLE  → if 0, pinned right
      bit 1 (2)  = width is FLEXIBLE        → if 0, fixed width
      bit 2 (4)  = left edge is FLEXIBLE    → if 0, pinned left
      bit 3 (8)  = bottom edge is FLEXIBLE  → if 0, pinned bottom
      bit 4 (16) = height is FLEXIBLE       → if 0, fixed height
      bit 5 (32) = top edge is FLEXIBLE     → if 0, pinned top

    Default value 63 = all flexible = no pinning.
    """
    if value is None:
        return {}
    return {
        "pin-right":    not bool(value & 1),
        "fixed-width":  not bool(value & 2),
        "pin-left":     not bool(value & 4),
        "pin-bottom":   not bool(value & 8),
        "fixed-height": not bool(value & 16),
        "pin-top":      not bool(value & 32),
    }

# ── Style extractors ──────────────────────────────────────────────────────────

def extract_border_style(borders):
    if not borders:
        return []
    results = []
    for b in borders:
        if not b.get("isEnabled", False):
            continue
        color = rgba_from_sketch_color(b.get("color"))
        thickness = b.get("thickness", 1)
        pos_map = {0: "center", 1: "inside", 2: "outside"}
        results.append({
            "border": f"{thickness}px solid {color}",
            "border_position": pos_map.get(b.get("position", 0), "center"),
            "border_color_hex": hex_from_sketch_color(b.get("color")),
        })
    return results

def extract_fill_style(fills):
    if not fills:
        return []
    results = []
    for fill in fills:
        if not fill.get("isEnabled", False):
            continue
        ft = fill.get("fillType", 0)
        if ft == 0:
            color = rgba_from_sketch_color(fill.get("color"))
            results.append({
                "background": color,
                "background_hex": hex_from_sketch_color(fill.get("color")),
                "fill_type": "solid"
            })
        elif ft == 1:
            gradient = fill.get("gradient", {})
            gt = gradient.get("gradientType", 0)
            stops = gradient.get("stops", [])
            css_stops = []
            for s in stops:
                c = rgba_from_sketch_color(s.get("color"))
                p = round(s.get("position", 0) * 100, 1)
                css_stops.append(f"{c} {p}%")
            fn = "linear-gradient" if gt == 0 else "radial-gradient"
            results.append({
                "background": f"{fn}({', '.join(css_stops)})",
                "fill_type": fn
            })
    return results

def extract_shadow_style(shadows, inner=False):
    if not shadows:
        return []
    results = []
    for s in shadows:
        if not s.get("isEnabled", False):
            continue
        x, y = s.get("offsetX", 0), s.get("offsetY", 0)
        blur, spread = s.get("blurRadius", 0), s.get("spread", 0)
        color = rgba_from_sketch_color(s.get("color"))
        inset = "inset " if inner else ""
        results.append(f"{inset}{x}px {y}px {blur}px {spread}px {color}")
    return results

def extract_blur_style(blur):
    if not blur or not blur.get("isEnabled", False):
        return None
    bt = blur.get("type", 0)
    r = blur.get("radius", 0)
    if bt == 0:
        return f"filter: blur({r}px)"
    elif bt == 3:
        return f"backdrop-filter: blur({r}px)"
    return None

def extract_text_style(style):
    if not style:
        return {}
    result = {}
    text_attrs = style.get("textStyle", {}).get("encodedAttributes", {})
    if not text_attrs:
        return result
    font = text_attrs.get("MSAttributedStringFontAttribute", {})
    if isinstance(font, dict):
        attrs = font.get("attributes", {})
        result["font-family"] = attrs.get("name", "")
        result["font-size"] = f"{attrs.get('size', 14)}px"
    color = text_attrs.get("MSAttributedStringColorAttribute")
    if color:
        result["color"] = rgba_from_sketch_color(color)
        result["color_hex"] = hex_from_sketch_color(color)
    para = text_attrs.get("paragraphStyle", {})
    if para:
        align_map = {0: "left", 1: "right", 2: "center", 3: "justify"}
        if "alignment" in para:
            result["text-align"] = align_map.get(para["alignment"], "left")
        if "maximumLineHeight" in para:
            result["line-height"] = f"{para['maximumLineHeight']}px"
        elif "minimumLineHeight" in para:
            result["line-height"] = f"{para['minimumLineHeight']}px"
    kern = text_attrs.get("kerning")
    if kern is not None and kern != 0:
        result["letter-spacing"] = f"{kern}px"
    transform = text_attrs.get("MSAttributedStringTextTransformAttribute")
    if transform == 1:
        result["text-transform"] = "uppercase"
    elif transform == 2:
        result["text-transform"] = "lowercase"
    return result

# ── Precise positioning helpers ────────────────────────────────────────────────

def round_num(v):
    """Round to 1 decimal, drop .0"""
    r = round(v, 1)
    return int(r) if r == int(r) else r

def compute_edge_distances(child_frame, parent_w, parent_h):
    """Compute distance from each edge of the child to the parent boundary."""
    x = child_frame.get("x", 0)
    y = child_frame.get("y", 0)
    w = child_frame.get("width", 0)
    h = child_frame.get("height", 0)
    return {
        "top": round_num(y),
        "left": round_num(x),
        "right": round_num(parent_w - x - w),
        "bottom": round_num(parent_h - y - h),
    }

def compute_sibling_gaps(layers):
    """Compute vertical and horizontal gaps between consecutive visible siblings."""
    visible = [l for l in layers if l.get("isVisible", True)]
    gaps = []
    for i in range(len(visible) - 1):
        f1 = visible[i].get("frame", {})
        f2 = visible[i + 1].get("frame", {})
        v_gap = round_num(f2.get("y", 0) - (f1.get("y", 0) + f1.get("height", 0)))
        h_gap = round_num(f2.get("x", 0) - (f1.get("x", 0) + f1.get("width", 0)))
        gaps.append({
            "between": f"{visible[i].get('name', '?')} → {visible[i+1].get('name', '?')}",
            "vertical_gap": v_gap,
            "horizontal_gap": h_gap,
        })
    return gaps

# ── Main extractor ─────────────────────────────────────────────────────────────

def extract_layer(layer, parent_abs_x=0, parent_abs_y=0, parent_w=None, parent_h=None, depth=0):
    """Extract CSS + precise positioning from a layer, recursively."""
    layer_type = layer.get("_class", "")
    name = layer.get("name", "Unknown")
    is_visible = layer.get("isVisible", True)

    frame = layer.get("frame", {})
    x = frame.get("x", 0)
    y = frame.get("y", 0)
    w = frame.get("width", 0)
    h = frame.get("height", 0)

    # Absolute position on the artboard
    abs_x = parent_abs_x + x
    abs_y = parent_abs_y + y

    result = {
        "name": name,
        "type": layer_type,
        "visible": is_visible,
        "position": {},
        "css": {},
        "children": []
    }

    # ── Position data ──────────────────────────────────────────────────────
    pos = result["position"]
    pos["local_x"] = round_num(x)
    pos["local_y"] = round_num(y)
    pos["abs_x"] = round_num(abs_x)
    pos["abs_y"] = round_num(abs_y)
    pos["width"] = round_num(w)
    pos["height"] = round_num(h)

    # Edge distances to parent
    if parent_w is not None and parent_h is not None:
        pos["edge_distances"] = compute_edge_distances(frame, parent_w, parent_h)

    # Constraints / pinning
    rc = layer.get("resizingConstraint")
    if rc is not None and rc != 63:  # 63 = default (all flexible, no pins)
        pins = decode_resizing_constraint(rc)
        active = [k for k, v in pins.items() if v]
        if active:
            pos["constraints"] = active

    # Aspect ratio lock
    if frame.get("constrainProportions"):
        pos["constrain_proportions"] = True

    # Fixed to viewport (sticky)
    if layer.get("isFixedToViewport"):
        pos["fixed_to_viewport"] = True

    # Flips
    if layer.get("isFlippedHorizontal"):
        pos["flipped_horizontal"] = True
    if layer.get("isFlippedVertical"):
        pos["flipped_vertical"] = True

    # Group layout type
    gl = layer.get("groupLayout", {})
    gl_class = gl.get("_class", "")
    if "InferredGroup" in gl_class:
        pos["layout"] = "auto (inferred)"
        axis = gl.get("axis", 0)
        pos["layout_axis"] = "horizontal" if axis == 0 else "vertical"
        pos["layout_anchor"] = gl.get("layoutAnchor", 0)
    elif "FreeformGroup" in gl_class:
        pos["layout"] = "freeform (absolute)"

    # Padding (on groups/artboards)
    pad = {}
    for side in ("left", "top", "right", "bottom"):
        v = layer.get(f"{side}Padding")
        if v and v > 0:
            pad[side] = round_num(v)
    if pad:
        pos["padding"] = pad

    # ── CSS visual styles ──────────────────────────────────────────────────
    css = result["css"]
    css["width"] = f"{round_num(w)}px"
    css["height"] = f"{round_num(h)}px"

    rotation = layer.get("rotation")
    if rotation and rotation != 0:
        css["transform"] = f"rotate({-rotation}deg)"

    style = layer.get("style", {})
    ctx = style.get("contextSettings", {})
    opacity = ctx.get("opacity", 1)
    if opacity < 1:
        css["opacity"] = round(opacity, 2)

    # Blend mode
    blend = ctx.get("blendMode", 0)
    blend_map = {0: "normal", 1: "darken", 2: "multiply", 3: "color-burn",
                 4: "lighten", 5: "screen", 6: "color-dodge", 7: "overlay",
                 8: "soft-light", 9: "hard-light", 10: "difference",
                 11: "exclusion", 12: "hue", 13: "saturation", 14: "color",
                 15: "luminosity"}
    bm = blend_map.get(blend, "normal")
    if bm != "normal":
        css["mix-blend-mode"] = bm

    fills = extract_fill_style(style.get("fills"))
    if fills:
        css["fills"] = fills

    borders = extract_border_style(style.get("borders"))
    if borders:
        css["borders"] = borders

    outer_shadows = extract_shadow_style(style.get("shadows"))
    inner_shadows = extract_shadow_style(style.get("innerShadows"), inner=True)
    all_shadows = outer_shadows + inner_shadows
    if all_shadows:
        css["box-shadow"] = ", ".join(all_shadows)

    blur = extract_blur_style(style.get("blur"))
    if blur:
        css["blur"] = blur

    # Border radius
    points = layer.get("points", [])
    if layer_type == "rectangle" and points:
        corners = [p.get("cornerRadius", 0) for p in points]
        if any(c > 0 for c in corners):
            if len(set(corners)) == 1:
                css["border-radius"] = f"{corners[0]}px"
            else:
                css["border-radius"] = " ".join(f"{c}px" for c in corners)
    if layer.get("fixedRadius"):
        css["border-radius"] = f"{layer['fixedRadius']}px"

    if layer.get("hasClippingMask"):
        css["overflow"] = "hidden"

    # Text
    if layer_type in ("text", "MSImmutableTextLayer"):
        text_css = extract_text_style(style)
        css.update(text_css)
        result["text_content"] = layer.get("attributedString", {}).get("string", "")

    # Symbol overrides
    if layer.get("overrideValues"):
        overrides = []
        for ov in layer["overrideValues"]:
            overrides.append({
                "name": ov.get("overrideName", ""),
                "value": str(ov.get("value", ""))[:200]
            })
        if overrides:
            result["overrides"] = overrides

    # ── Children + sibling gaps ────────────────────────────────────────────
    children = layer.get("layers", [])
    if children:
        # Compute gaps between siblings
        gaps = compute_sibling_gaps(children)
        if gaps:
            result["sibling_gaps"] = gaps

        for child in children:
            result["children"].append(
                extract_layer(child, abs_x, abs_y, w, h, depth + 1)
            )

    return result

# ── Formatter ──────────────────────────────────────────────────────────────────

def format_output(data, indent=0, artboard_x=0, artboard_y=0):
    lines = []
    pfx = "  " * indent
    vis = "" if data["visible"] else " [HIDDEN]"
    lines.append(f"{pfx}── {data['name']} ({data['type']}){vis}")

    pos = data.get("position", {})
    css = data.get("css", {})

    # ── Position block ─────────────────────────────────────────────────
    # Local (relative to parent)
    lx, ly = pos.get("local_x", 0), pos.get("local_y", 0)
    w, h = pos.get("width", 0), pos.get("height", 0)
    lines.append(f"{pfx}   ┌ local:  left={lx}  top={ly}")
    lines.append(f"{pfx}   │ size:   {w} × {h}")

    # Absolute (relative to artboard origin)
    if indent > 0:
        ax = round_num(pos.get("abs_x", 0) - artboard_x)
        ay = round_num(pos.get("abs_y", 0) - artboard_y)
        lines.append(f"{pfx}   │ abs:    left={ax}  top={ay}")

    # Edge distances to parent
    ed = pos.get("edge_distances")
    if ed:
        lines.append(f"{pfx}   │ edges→parent:  top={ed['top']}  right={ed['right']}  bottom={ed['bottom']}  left={ed['left']}")

    # Constraints
    constraints = pos.get("constraints")
    if constraints:
        lines.append(f"{pfx}   │ constraints: {', '.join(constraints)}")

    if pos.get("constrain_proportions"):
        lines.append(f"{pfx}   │ aspect-ratio: locked")
    if pos.get("fixed_to_viewport"):
        lines.append(f"{pfx}   │ position: fixed (sticky to viewport)")
    if pos.get("flipped_horizontal"):
        lines.append(f"{pfx}   │ scale-x: -1")
    if pos.get("flipped_vertical"):
        lines.append(f"{pfx}   │ scale-y: -1")

    layout = pos.get("layout")
    if layout:
        axis = pos.get("layout_axis", "")
        lines.append(f"{pfx}   │ layout: {layout} ({axis})")

    pad = pos.get("padding")
    if pad:
        lines.append(f"{pfx}   │ padding: {pad}")

    lines.append(f"{pfx}   └─")

    # ── Visual CSS ─────────────────────────────────────────────────────
    if "transform" in css:
        lines.append(f"{pfx}   transform: {css['transform']}")
    if "opacity" in css:
        lines.append(f"{pfx}   opacity: {css['opacity']}")
    if "mix-blend-mode" in css:
        lines.append(f"{pfx}   mix-blend-mode: {css['mix-blend-mode']}")

    for fill in css.get("fills", []):
        bg = fill.get("background", "")
        hx = fill.get("background_hex", "")
        extra = f" ({hx})" if hx else ""
        lines.append(f"{pfx}   background: {bg}{extra}")

    for b in css.get("borders", []):
        lines.append(f"{pfx}   border: {b['border']}  [{b['border_position']}]")

    if "border-radius" in css:
        lines.append(f"{pfx}   border-radius: {css['border-radius']}")
    if "box-shadow" in css:
        lines.append(f"{pfx}   box-shadow: {css['box-shadow']}")
    if "blur" in css:
        lines.append(f"{pfx}   {css['blur']}")
    if "overflow" in css:
        lines.append(f"{pfx}   overflow: {css['overflow']}")

    for prop in ["font-family", "font-size", "color", "color_hex", "text-align",
                  "line-height", "letter-spacing", "text-transform"]:
        if prop in css:
            lines.append(f"{pfx}   {prop}: {css[prop]}")

    if "text_content" in data:
        text = data["text_content"].replace("\n", "\\n")
        if len(text) > 120:
            text = text[:120] + "..."
        lines.append(f"{pfx}   text: \"{text}\"")

    if "overrides" in data:
        lines.append(f"{pfx}   overrides:")
        for ov in data["overrides"][:10]:
            lines.append(f"{pfx}     - {ov['name']}: {ov['value']}")

    # ── Sibling gaps ───────────────────────────────────────────────────
    gaps = data.get("sibling_gaps", [])

    # Determine artboard origin for absolute coord display
    if indent == 0:
        artboard_x = pos.get("abs_x", 0)
        artboard_y = pos.get("abs_y", 0)

    children = data.get("children", [])
    for i, child in enumerate(children):
        lines.extend(format_output(child, indent + 1, artboard_x, artboard_y).split("\n"))
        # Show gap after this child (if any)
        if i < len(gaps):
            g = gaps[i]
            gv, gh = g["vertical_gap"], g["horizontal_gap"]
            if gv != 0 or gh != 0:
                gap_pfx = "  " * (indent + 1)
                parts = []
                if gv != 0:
                    parts.append(f"v-gap={gv}px")
                if gh != 0:
                    parts.append(f"h-gap={gh}px")
                lines.append(f"{gap_pfx}   ↕ {' | '.join(parts)}  ({g['between']})")

    return "\n".join(lines)


# ══ Main ═══════════════════════════════════════════════════════════════════════

with zipfile.ZipFile(sketch_file, 'r') as z:
    with z.open("meta.json") as f:
        meta = json.load(f)

    page_files = [f for f in z.namelist() if f.startswith("pages/")]
    os.makedirs("extracted_css", exist_ok=True)

    for page_file in page_files:
        with z.open(page_file) as f:
            page_data = json.load(f)

        page_name = page_data.get("name", "Unknown Page")

        print(f"\n{'='*80}")
        print(f"PAGE: {page_name}")
        print(f"{'='*80}")

        artboards = page_data.get("layers", [])
        all_artboard_data = []

        for artboard in artboards:
            artboard_name = artboard.get("name", "Unknown")
            print(f"\n{'─'*60}")
            print(f"ARTBOARD: {artboard_name}")
            print(f"{'─'*60}")

            extracted = extract_layer(artboard)
            all_artboard_data.append(extracted)

            output = format_output(extracted)
            print(output)

        # Save JSON
        safe_name = page_name.replace("/", "-").replace(" ", "_")
        json_path = f"extracted_css/{safe_name}.json"
        with open(json_path, "w") as f:
            json.dump(all_artboard_data, f, indent=2, default=str)
        print(f"\nSaved: {json_path}")

        # Save readable TXT
        txt_path = f"extracted_css/{safe_name}.txt"
        with open(txt_path, "w") as f:
            f.write(f"PAGE: {page_name}\n")
            f.write(f"{'='*80}\n\n")
            for ab_data in all_artboard_data:
                f.write(format_output(ab_data))
                f.write("\n\n")
        print(f"Saved: {txt_path}")

print(f"\nDone! All extracted CSS saved to extracted_css/")
