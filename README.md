# logos-wig — Network Graph

An interactive force-directed network graph built with **D3.js v7**.

## Features

- Force-directed layout with collision detection
- Node highlighting — click a node to highlight its neighbourhood
- Tooltip with node name, group, and connection count
- Search — filter by node name in real-time
- Group filter — show only nodes belonging to a selected group
- Zoom & pan (mouse-wheel / pinch)
- Drag nodes to reposition them
- Reheat button to re-run the physics simulation
- Statistics panel (node count, edge count, group count, average degree)

## Getting started

No build step required. Open `index.html` directly in any modern browser, or
serve the directory with any static file server:

```bash
npx serve .
# then open http://localhost:3000
```

## File structure

| File | Purpose |
|------|---------|
| `index.html` | Application shell & sidebar UI |
| `style.css` | Dark-theme styles |
| `graph.js` | D3 force-directed graph logic |
| `data.js` | Sample node & edge dataset |

## Customising the data

Edit `data.js` to add your own nodes and links.  
Each **node** needs `id`, `group` (integer), and `label`.  
Each **link** needs `source`, `target` (matching node ids), and `value` (edge weight).