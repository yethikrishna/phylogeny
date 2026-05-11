<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import * as d3 from 'd3';
  import { ZoomIn, ZoomOut, Maximize2, Info } from 'lucide-svelte';

  export let treeData: any;
  export let width = 900;
  export let height = 600;

  let svgElement: SVGSVGElement;
  let svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  let g: d3.Selection<SVGGElement, unknown, null, undefined>;
  let zoom: d3.ZoomBehavior<SVGSVGElement, unknown>;
  let selectedNode: any = null;

  // Color scale for fitness scores
  const fitnessColor = d3.scaleSequential(d3.interpolateRdYlGn)
    .domain([0, 1]);

  onMount(() => {
    initializeTree();
    renderTree();
  });

  function initializeTree() {
    svg = d3.select(svgElement);
    g = svg.select('g.tree-container');
    
    // Setup zoom behavior
    zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
  }

  function renderTree() {
    if (!treeData) return;

    // Clear existing
    g.selectAll('*').remove();

    // Create hierarchy
    const hierarchy = d3.hierarchy(treeData);
    
    // Calculate layout
    const treeLayout = d3.tree<any>()
      .size([height - 100, width - 250])
      .separation((a, b) => a.parent === b.parent ? 1 : 2);

    const root = treeLayout(hierarchy);

    // Draw links
    const links = g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkHorizontal<any, any>()
        .x(d => d.y)
        .y(d => d.x)
      )
      .attr('fill', 'none')
      .attr('stroke', d => {
        const fitness = d.target.data.fitness_score || 0.5;
        return fitnessColor(fitness);
      })
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.7);

    // Draw nodes
    const nodes = g.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.y},${d.x})`)
      .style('cursor', 'pointer')
      .on('click', (event, d) => selectNode(d.data));

    // Node circles
    nodes.append('circle')
      .attr('r', d => d.children ? 8 : 6)
      .attr('fill', d => {
        const fitness = d.data.fitness_score || 0.5;
        return fitnessColor(fitness);
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))');

    // Node labels
    nodes.append('text')
      .attr('dy', '0.31em')
      .attr('x', d => d.children ? -12 : 12)
      .attr('text-anchor', d => d.children ? 'end' : 'start')
      .text(d => d.data.title?.substring(0, 20) || d.data.id?.substring(0, 8))
      .attr('font-size', '12px')
      .attr('fill', '#374151');

    // Add branch length labels
    nodes.append('text')
      .attr('dy', '-10px')
      .attr('x', d => d.children ? -12 : 12)
      .attr('text-anchor', d => d.children ? 'end' : 'start')
      .text(d => d.data.branch_length ? d.data.branch_length.toFixed(3) : '')
      .attr('font-size', '10px')
      .attr('fill', '#6b7280');
  }

  function selectNode(nodeData: any) {
    selectedNode = nodeData;
    // Highlight selected node
    g.selectAll('.node circle')
      .attr('stroke-width', d => d.data.id === nodeData.id ? 4 : 2)
      .attr('stroke', d => d.data.id === nodeData.id ? '#2563eb' : '#fff');
  }

  function zoomIn() {
    svg.transition().duration(300).call(zoom.scaleBy, 1.5);
  }

  function zoomOut() {
    svg.transition().duration(300).call(zoom.scaleBy, 0.75);
  }

  function resetZoom() {
    svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
  }

  function expandAll() {
    // Implementation for expanding all nodes
  }

  $: if (treeData) {
    renderTree();
  }

  onDestroy(() => {
    // Cleanup
  });
</script>

<div class="tree-viewer relative bg-white rounded-xl shadow-lg overflow-hidden">
  <!-- Toolbar -->
  <div class="absolute top-4 right-4 z-10 flex gap-2">
    <button 
      on:click={zoomIn}
      class="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors"
      title="Zoom In"
    >
      <ZoomIn class="w-5 h-5 text-gray-600" />
    </button>
    <button 
      on:click={zoomOut}
      class="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors"
      title="Zoom Out"
    >
      <ZoomOut class="w-5 h-5 text-gray-600" />
    </button>
    <button 
      on:click={resetZoom}
      class="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors"
      title="Reset View"
    >
      <Maximize2 class="w-5 h-5 text-gray-600" />
    </button>
  </div>

  <!-- Legend -->
  <div class="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-md">
    <div class="text-xs font-medium text-gray-700 mb-2">Fitness Score</div>
    <div class="flex items-center gap-1">
      <span class="text-xs text-gray-500">0</span>
      <div class="w-24 h-3 rounded" style="background: linear-gradient(to right, #ff4444, #ffff44, #44ff44)" />
      <span class="text-xs text-gray-500">1</span>
    </div>
  </div>

  <!-- SVG Tree -->
  <svg bind:this={svgElement} {width} {height} class="bg-gradient-to-br from-slate-50 to-gray-100">
    <g class="tree-container" transform="translate(40, 40)" />
  </svg>

  <!-- Selected Node Panel -->
  {#if selectedNode}
    <div class="absolute bottom-4 left-4 right-4 z-10 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg border border-gray-200">
      <div class="flex items-start justify-between">
        <div>
          <h4 class="font-semibold text-gray-900">{selectedNode.title || 'Untitled Prompt'}</h4>
          <p class="text-sm text-gray-500 mt-1">DNA: {selectedNode.dna_fingerprint?.substring(0, 16)}...</p>
        </div>
        <div class="text-right">
          <div class="text-sm text-gray-500">Fitness Score</div>
          <div class="text-2xl font-bold" style="color: {fitnessColor(selectedNode.fitness_score || 0.5)}">
            {(selectedNode.fitness_score || 0).toFixed(3)}
          </div>
        </div>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="px-3 py-1.5 bg-primary-500 text-white text-sm rounded-lg hover:bg-primary-600 transition-colors">
          View Details
        </button>
        <button class="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors">
          Compare
        </button>
      </div>
    </div>
  {/if}
</div>

<style>
  .node:hover circle {
    r: 10;
  }
  
  .link:hover {
    stroke-width: 3;
    stroke-opacity: 1;
  }
</style>
