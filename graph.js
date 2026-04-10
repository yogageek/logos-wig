/* Network Graph — D3 v7 force-directed layout */
(function () {
  "use strict";

  const COLOR_PALETTE = [
    "#4e79a7", "#f28e2b", "#e15759", "#76b7b2",
    "#59a14f", "#edc948", "#b07aa1", "#ff9da7"
  ];

  const NODE_RADIUS   = 22;
  const LINK_DISTANCE = 140;

  /* ── state ─────────────────────────────────────────── */
  let simulation, svg, linkGroup, nodeGroup, labelGroup;
  let selectedNode = null;
  let isDragging    = false;

  /* ── deep-clone data so D3 mutations don't pollute the source ── */
  function cloneData(data) {
    return {
      nodes: data.nodes.map(n => ({ ...n })),
      links: data.links.map(l => ({ ...l }))
    };
  }

  /* ── colour helper ─────────────────────────────────── */
  function groupColor(group) {
    return COLOR_PALETTE[(group - 1) % COLOR_PALETTE.length];
  }

  /* ── tooltip ───────────────────────────────────────── */
  const tooltip = d3.select("#tooltip");

  function showTooltip(event, d) {
    const connections = simulation.force("link").links()
      .filter(l => l.source.id === d.id || l.target.id === d.id).length;
    tooltip
      .style("display", "block")
      .html(
        `<strong>${d.label}</strong><br>` +
        `Group: ${d.group}<br>` +
        `Connections: ${connections}`
      );
    moveTooltip(event);
  }

  function moveTooltip(event) {
    tooltip
      .style("left", (event.pageX + 14) + "px")
      .style("top",  (event.pageY - 28) + "px");
  }

  function hideTooltip() {
    tooltip.style("display", "none");
  }

  /* ── highlight helpers ─────────────────────────────── */
  function getNeighbours(d) {
    const neighbours = new Set([d.id]);
    simulation.force("link").links().forEach(l => {
      if (l.source.id === d.id) neighbours.add(l.target.id);
      if (l.target.id === d.id) neighbours.add(l.source.id);
    });
    return neighbours;
  }

  function applyHighlight(neighbours) {
    nodeGroup.selectAll("circle")
      .classed("dimmed",      nd => !neighbours.has(nd.id))
      .classed("highlighted", nd =>  neighbours.has(nd.id) && nd.id !== selectedNode?.id)
      .classed("selected",    nd =>  nd.id === selectedNode?.id);

    labelGroup.selectAll("text")
      .classed("dimmed", nd => !neighbours.has(nd.id));

    linkGroup.selectAll("line")
      .classed("dimmed", l =>
        !neighbours.has(l.source.id) || !neighbours.has(l.target.id))
      .classed("active", l =>
         neighbours.has(l.source.id) && neighbours.has(l.target.id));
  }

  function clearHighlight() {
    nodeGroup.selectAll("circle")
      .classed("dimmed highlighted selected", false);
    labelGroup.selectAll("text").classed("dimmed", false);
    linkGroup.selectAll("line").classed("dimmed active", false);
  }

  /* ── drag handlers ─────────────────────────────────── */
  function drag(sim) {
    return d3.drag()
      .on("start", (event, d) => {
        isDragging = true;
        if (!event.active) sim.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        isDragging = false;
        if (!event.active) sim.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });
  }

  /* ── build / rebuild graph ─────────────────────────── */
  function buildGraph(data) {
    const container = document.getElementById("graph-container");
    const W = container.clientWidth  || 800;
    const H = container.clientHeight || 600;

    /* clear any previous render */
    d3.select("#graph-svg").remove();

    svg = d3.select("#graph-container")
      .append("svg")
      .attr("id", "graph-svg")
      .attr("width",  "100%")
      .attr("height", "100%")
      .attr("viewBox", `0 0 ${W} ${H}`)
      .call(
        d3.zoom()
          .scaleExtent([0.25, 4])
          .on("zoom", event => rootGroup.attr("transform", event.transform))
      );

    /* arrow-head marker */
    svg.append("defs").append("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", NODE_RADIUS + 10)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#aaa");

    const rootGroup = svg.append("g");

    linkGroup  = rootGroup.append("g").attr("class", "links");
    nodeGroup  = rootGroup.append("g").attr("class", "nodes");
    labelGroup = rootGroup.append("g").attr("class", "labels");

    /* ── simulation ── */
    simulation = d3.forceSimulation(data.nodes)
      .force("link",   d3.forceLink(data.links)
                          .id(d => d.id)
                          .distance(LINK_DISTANCE))
      .force("charge", d3.forceManyBody().strength(-350))
      .force("center", d3.forceCenter(W / 2, H / 2))
      .force("collision", d3.forceCollide(NODE_RADIUS + 8));

    /* ── links ── */
    const link = linkGroup.selectAll("line")
      .data(data.links)
      .join("line")
      .attr("stroke-width", d => Math.sqrt(d.value) * 1.5)
      .attr("marker-end", "url(#arrow)");

    /* ── nodes ── */
    const node = nodeGroup.selectAll("circle")
      .data(data.nodes)
      .join("circle")
      .attr("r", NODE_RADIUS)
      .attr("fill", d => groupColor(d.group))
      .on("mouseover", (event, d) => {
        if (!isDragging) showTooltip(event, d);
      })
      .on("mousemove", (event) => {
        if (!isDragging) moveTooltip(event);
      })
      .on("mouseout", () => hideTooltip())
      .on("click", (event, d) => {
        event.stopPropagation();
        if (selectedNode && selectedNode.id === d.id) {
          selectedNode = null;
          clearHighlight();
        } else {
          selectedNode = d;
          applyHighlight(getNeighbours(d));
        }
      })
      .call(drag(simulation));

    /* ── labels ── */
    const label = labelGroup.selectAll("text")
      .data(data.nodes)
      .join("text")
      .attr("dy", "0.35em")
      .attr("text-anchor", "middle")
      .text(d => d.label)
      .on("mouseover", (event, d) => {
        if (!isDragging) showTooltip(event, d);
      })
      .on("mousemove", (event) => {
        if (!isDragging) moveTooltip(event);
      })
      .on("mouseout", () => hideTooltip())
      .on("click", (event, d) => {
        event.stopPropagation();
        if (selectedNode && selectedNode.id === d.id) {
          selectedNode = null;
          clearHighlight();
        } else {
          selectedNode = d;
          applyHighlight(getNeighbours(d));
        }
      });

    /* click on background deselects */
    svg.on("click", () => {
      selectedNode = null;
      clearHighlight();
    });

    /* ── tick ── */
    simulation.on("tick", () => {
      link
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);

      node
        .attr("cx", d => d.x)
        .attr("cy", d => d.y);

      label
        .attr("x", d => d.x)
        .attr("y", d => d.y);
    });

    updateStats(data);
  }

  /* ── stats panel ───────────────────────────────────── */
  function updateStats(data) {
    document.getElementById("stat-nodes").textContent = data.nodes.length;
    document.getElementById("stat-links").textContent = data.links.length;

    const groups = new Set(data.nodes.map(n => n.group)).size;
    document.getElementById("stat-groups").textContent = groups;

    const avgDeg = data.nodes.length
      ? ((data.links.length * 2) / data.nodes.length).toFixed(1)
      : 0;
    document.getElementById("stat-avg-degree").textContent = avgDeg;
  }

  /* ── controls ──────────────────────────────────────── */
  function initControls(originalData) {
    /* search */
    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", () => {
      const term = searchInput.value.trim().toLowerCase();
      if (!term) {
        clearHighlight();
        selectedNode = null;
        return;
      }
      const match = originalData.nodes.find(
        n => n.label.toLowerCase().includes(term)
      );
      if (match) {
        selectedNode = match;
        applyHighlight(getNeighbours(match));
      }
    });

    /* filter by group */
    const groupFilter = document.getElementById("group-filter");
    const groups = [...new Set(originalData.nodes.map(n => n.group))].sort();
    groups.forEach(g => {
      const opt = document.createElement("option");
      opt.value = g;
      opt.textContent = `Group ${g}`;
      groupFilter.appendChild(opt);
    });

    groupFilter.addEventListener("change", () => {
      const val = groupFilter.value;
      selectedNode = null;
      clearHighlight();

      if (val === "all") {
        buildGraph(cloneData(originalData));
        return;
      }

      const gNum = parseInt(val, 10);
      const nodeIds = new Set(
        originalData.nodes.filter(n => n.group === gNum).map(n => n.id)
      );
      const filtered = {
        nodes: originalData.nodes.filter(n => n.group === gNum),
        links: originalData.links.filter(
          l => nodeIds.has(l.source) && nodeIds.has(l.target)
        )
      };
      buildGraph(cloneData(filtered));
    });

    /* reset */
    document.getElementById("reset-btn").addEventListener("click", () => {
      groupFilter.value = "all";
      searchInput.value = "";
      selectedNode = null;
      buildGraph(cloneData(originalData));
    });

    /* reheat */
    document.getElementById("reheat-btn").addEventListener("click", () => {
      if (simulation) simulation.alpha(0.8).restart();
    });
  }

  /* ── resize ────────────────────────────────────────── */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const val = document.getElementById("group-filter").value;
      if (val === "all") {
        buildGraph(cloneData(graphData));
      }
    }, 250);
  });

  /* ── init ──────────────────────────────────────────── */
  document.addEventListener("DOMContentLoaded", () => {
    buildGraph(cloneData(graphData));
    initControls(graphData);
  });
})();
