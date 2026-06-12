"use strict";

class TreeNode {
  constructor(value, index) {
    this.value = value;
    this.index = index;
    this.left = null;
    this.right = null;
  }
}

const SAMPLE_INPUT = "[8, 4, 12, 2, 6, 10, 14, null, null, 5, 7]";

const els = {
  treeInput: document.querySelector("#treeInput"),
  targetInput: document.querySelector("#targetInput"),
  analyzeBtn: document.querySelector("#analyzeBtn"),
  sampleBtn: document.querySelector("#sampleBtn"),
  clearBtn: document.querySelector("#clearBtn"),
  copyBtn: document.querySelector("#copyBtn"),
  message: document.querySelector("#message"),
  nodeBadge: document.querySelector("#nodeBadge"),
  treeSvg: document.querySelector("#treeSvg"),
  traversalList: document.querySelector("#traversalList"),
  statsList: document.querySelector("#statsList"),
  propertyList: document.querySelector("#propertyList"),
  pathResult: document.querySelector("#pathResult"),
  textTree: document.querySelector("#textTree"),
};

let latestReport = "";

function parseValue(raw) {
  const trimmed = raw.trim();
  const nullTokens = new Set(["", "null", "none", "nil", "#"]);

  if (nullTokens.has(trimmed.toLowerCase())) {
    return null;
  }

  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }

  const numberValue = Number(trimmed);
  return Number.isFinite(numberValue) && trimmed !== "" ? numberValue : trimmed;
}

function parseInput(input) {
  const cleaned = input.trim();
  if (!cleaned) {
    return [];
  }

  const withoutBrackets = cleaned.replace(/^\[/, "").replace(/\]$/, "");
  const tokens = withoutBrackets
    .split(/[,，\s]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return tokens.map(parseValue);
}

function buildTree(levelOrder) {
  const nodes = levelOrder.map((value, index) => (value === null ? null : new TreeNode(value, index)));
  const warnings = [];

  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index];
    if (!node) {
      const leftIndex = index * 2 + 1;
      const rightIndex = index * 2 + 2;
      if (nodes[leftIndex] || nodes[rightIndex]) {
        warnings.push(`第 ${index + 1} 个位置是空节点，它的子节点会被忽略。`);
      }
      continue;
    }
    node.left = nodes[index * 2 + 1] || null;
    node.right = nodes[index * 2 + 2] || null;
  }

  return {
    root: nodes[0] || null,
    nodes,
    warnings,
  };
}

function valueText(value) {
  return String(value);
}

function compareValues(a, b) {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b), "zh-CN");
}

function preorder(node, result = []) {
  if (!node) return result;
  result.push(node.value);
  preorder(node.left, result);
  preorder(node.right, result);
  return result;
}

function inorder(node, result = []) {
  if (!node) return result;
  inorder(node.left, result);
  result.push(node.value);
  inorder(node.right, result);
  return result;
}

function postorder(node, result = []) {
  if (!node) return result;
  postorder(node.left, result);
  postorder(node.right, result);
  result.push(node.value);
  return result;
}

function levelorder(root) {
  if (!root) return [];
  const queue = [root];
  const result = [];

  while (queue.length) {
    const node = queue.shift();
    result.push(node.value);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }

  return result;
}

function iterativePreorder(root) {
  if (!root) return [];
  const stack = [root];
  const result = [];

  while (stack.length) {
    const node = stack.pop();
    result.push(node.value);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }

  return result;
}

function iterativeInorder(root) {
  const stack = [];
  const result = [];
  let current = root;

  while (current || stack.length) {
    while (current) {
      stack.push(current);
      current = current.left;
    }
    current = stack.pop();
    result.push(current.value);
    current = current.right;
  }

  return result;
}

function iterativePostorder(root) {
  if (!root) return [];
  const stack = [root];
  const output = [];

  while (stack.length) {
    const node = stack.pop();
    output.push(node.value);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }

  return output.reverse();
}

function countNodes(node) {
  if (!node) return 0;
  return 1 + countNodes(node.left) + countNodes(node.right);
}

function countLeaves(node) {
  if (!node) return 0;
  if (!node.left && !node.right) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

function height(node) {
  if (!node) return 0;
  return 1 + Math.max(height(node.left), height(node.right));
}

function levelCounts(root) {
  if (!root) return [];
  const counts = [];
  const queue = [{ node: root, depth: 0 }];

  while (queue.length) {
    const { node, depth } = queue.shift();
    counts[depth] = (counts[depth] || 0) + 1;
    if (node.left) queue.push({ node: node.left, depth: depth + 1 });
    if (node.right) queue.push({ node: node.right, depth: depth + 1 });
  }

  return counts;
}

function isFull(node) {
  if (!node) return true;
  const treeHeight = height(node);
  return countNodes(node) === 2 ** treeHeight - 1;
}

function isComplete(root) {
  if (!root) return true;
  const queue = [root];
  let seenEmpty = false;

  while (queue.length) {
    const node = queue.shift();
    if (!node) {
      seenEmpty = true;
      continue;
    }
    if (seenEmpty) {
      return false;
    }
    queue.push(node.left);
    queue.push(node.right);
  }

  return true;
}

function checkBalanced(node) {
  if (!node) return { balanced: true, height: 0 };
  const left = checkBalanced(node.left);
  const right = checkBalanced(node.right);
  return {
    balanced: left.balanced && right.balanced && Math.abs(left.height - right.height) <= 1,
    height: 1 + Math.max(left.height, right.height),
  };
}

function isBST(node, min = null, max = null) {
  if (!node) return true;
  if (min !== null && compareValues(node.value, min) <= 0) return false;
  if (max !== null && compareValues(node.value, max) >= 0) return false;
  return isBST(node.left, min, node.value) && isBST(node.right, node.value, max);
}

function findPath(root, target) {
  const targetKey = valueText(target);
  const path = [];

  function walk(node, depth) {
    if (!node) return null;
    path.push(node.value);
    if (valueText(node.value) === targetKey) {
      return {
        found: true,
        path: [...path],
        depth,
      };
    }
    const leftResult = walk(node.left, depth + 1);
    if (leftResult) return leftResult;
    const rightResult = walk(node.right, depth + 1);
    if (rightResult) return rightResult;
    path.pop();
    return null;
  }

  return walk(root, 1) || { found: false, path: [], depth: 0 };
}

function formatArray(values) {
  return values.length ? values.map(valueText).join(" ") : "空";
}

function renderDefinitionList(element, pairs) {
  element.innerHTML = pairs
    .map(
      ([term, desc]) => `
        <div>
          <dt>${term}</dt>
          <dd>${desc}</dd>
        </div>
      `
    )
    .join("");
}

function yesNo(value) {
  return `<span class="${value ? "tag-yes" : "tag-no"}">${value ? "是" : "否"}</span>`;
}

function collectLayout(root) {
  const positioned = [];
  let nextX = 0;

  function walk(node, depth) {
    if (!node) return;
    walk(node.left, depth + 1);
    positioned.push({ node, xIndex: nextX, depth });
    nextX += 1;
    walk(node.right, depth + 1);
  }

  walk(root, 0);
  return positioned;
}

function renderSvg(root, targetResult) {
  const svg = els.treeSvg;
  svg.innerHTML = "";

  if (!root) {
    svg.setAttribute("viewBox", "0 0 640 360");
    svg.innerHTML = '<text class="empty-state" x="320" y="180">空树</text>';
    return;
  }

  const layout = collectLayout(root);
  const heightValue = Math.max(1, height(root));
  const gapX = 92;
  const gapY = 86;
  const marginX = 54;
  const marginY = 52;
  const width = Math.max(640, (layout.length - 1) * gapX + marginX * 2);
  const svgHeight = Math.max(360, (heightValue - 1) * gapY + marginY * 2);
  const positions = new Map();

  layout.forEach((item) => {
    positions.set(item.node, {
      x: marginX + item.xIndex * gapX,
      y: marginY + item.depth * gapY,
    });
  });

  svg.setAttribute("viewBox", `0 0 ${width} ${svgHeight}`);

  const edges = [];
  const nodes = [];
  const targetKey = targetResult.found ? valueText(targetResult.path[targetResult.path.length - 1]) : null;

  layout.forEach(({ node }) => {
    const from = positions.get(node);
    [node.left, node.right].forEach((child) => {
      if (!child) return;
      const to = positions.get(child);
      edges.push(`<line class="tree-edge" x1="${from.x}" y1="${from.y + 24}" x2="${to.x}" y2="${to.y - 24}" />`);
    });
  });

  layout.forEach(({ node }) => {
    const point = positions.get(node);
    const isTarget = targetKey !== null && valueText(node.value) === targetKey;
    nodes.push(`
      <g>
        <circle class="tree-node ${isTarget ? "target" : ""}" cx="${point.x}" cy="${point.y}" r="25"></circle>
        <text class="tree-label" x="${point.x}" y="${point.y}">${escapeHtml(valueText(node.value))}</text>
      </g>
    `);
  });

  svg.innerHTML = [...edges, ...nodes].join("");
}

function textTree(root) {
  if (!root) return "空树";

  function buildLines(node) {
    if (!node) return [];
    const label = valueText(node.value);
    if (!node.left && !node.right) return [label];

    const leftLines = buildLines(node.left);
    const rightLines = buildLines(node.right);
    const leftWidth = leftLines.length ? leftLines[0].length : 0;
    const rightWidth = rightLines.length ? rightLines[0].length : 0;
    const rootWidth = label.length;
    const firstLine = `${" ".repeat(leftWidth + 1)}${label}${" ".repeat(rightWidth + 1)}`;
    const branchLine = `${leftLines.length ? " ".repeat(leftWidth) + "/" : " ".repeat(leftWidth + 1)}${" ".repeat(rootWidth)}${rightLines.length ? "\\" + " ".repeat(rightWidth) : " ".repeat(rightWidth + 1)}`;
    const lineCount = Math.max(leftLines.length, rightLines.length);
    const lines = [firstLine, branchLine];

    for (let index = 0; index < lineCount; index += 1) {
      const leftPart = (leftLines[index] || "").padEnd(leftWidth, " ");
      const rightPart = (rightLines[index] || "").padEnd(rightWidth, " ");
      lines.push(`${leftPart} ${" ".repeat(rootWidth)} ${rightPart}`);
    }

    const maxWidth = Math.max(...lines.map((line) => line.length));
    return lines.map((line) => line.padEnd(maxWidth, " "));
  }

  return buildLines(root).join("\n");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function analyze() {
  try {
    const values = parseInput(els.treeInput.value);
    const { root, nodes, warnings } = buildTree(values);
    const targetValue = parseValue(els.targetInput.value);
    const targetResult = targetValue === null ? { found: false, path: [], depth: 0 } : findPath(root, targetValue);
    const levelCountValues = levelCounts(root);
    const traversals = {
      preorder: preorder(root),
      inorder: inorder(root),
      postorder: postorder(root),
      levelorder: levelorder(root),
      iterativePreorder: iterativePreorder(root),
      iterativeInorder: iterativeInorder(root),
      iterativePostorder: iterativePostorder(root),
    };
    const stats = {
      nodeCount: countNodes(root),
      leafCount: countLeaves(root),
      height: height(root),
      levelCounts: levelCountValues,
      maxWidth: levelCountValues.length ? Math.max(...levelCountValues) : 0,
    };
    const properties = {
      empty: !root,
      full: isFull(root),
      complete: isComplete(root),
      balanced: checkBalanced(root).balanced,
      bst: isBST(root),
    };

    renderDefinitionList(els.traversalList, [
      ["前序遍历（递归）", formatArray(traversals.preorder)],
      ["中序遍历（递归）", formatArray(traversals.inorder)],
      ["后序遍历（递归）", formatArray(traversals.postorder)],
      ["层序遍历", formatArray(traversals.levelorder)],
      ["前序遍历（非递归）", formatArray(traversals.iterativePreorder)],
      ["中序遍历（非递归）", formatArray(traversals.iterativeInorder)],
      ["后序遍历（非递归）", formatArray(traversals.iterativePostorder)],
    ]);

    renderDefinitionList(els.statsList, [
      ["节点总数", stats.nodeCount],
      ["叶子节点数量", stats.leafCount],
      ["树的高度", stats.height],
      ["每一层节点数", `[${stats.levelCounts.join(", ")}]`],
      ["最大宽度", stats.maxWidth],
    ]);

    renderDefinitionList(els.propertyList, [
      ["是否为空树", yesNo(properties.empty)],
      ["是否为满二叉树", yesNo(properties.full)],
      ["是否为完全二叉树", yesNo(properties.complete)],
      ["是否为平衡二叉树", yesNo(properties.balanced)],
      ["是否为二叉搜索树", yesNo(properties.bst)],
    ]);

    els.pathResult.innerHTML = targetResult.found
      ? `查找值 <strong>${escapeHtml(valueText(targetValue))}</strong> 存在。<br>根到目标路径：<strong>${targetResult.path.map(valueText).join(" -> ")}</strong><br>所在层数：<strong>第 ${targetResult.depth} 层</strong>`
      : `查找值 <strong>${escapeHtml(valueText(targetValue))}</strong> 不存在。`;

    const treeText = textTree(root);
    els.textTree.textContent = treeText;
    els.nodeBadge.textContent = `${stats.nodeCount} 个节点`;
    renderSvg(root, targetResult);

    latestReport = makeReport(values, traversals, stats, properties, targetValue, targetResult, treeText);
    setMessage(warnings.length ? warnings.join(" ") : "分析完成。", warnings.length ? "error" : "ok");

    return { values, root, nodes, traversals, stats, properties, targetResult };
  } catch (error) {
    setMessage(`输入解析失败：${error.message}`, "error");
    return null;
  }
}

function makeReport(values, traversals, stats, properties, targetValue, targetResult, treeText) {
  const propertyText = [
    `是否为空树：${properties.empty ? "是" : "否"}`,
    `是否为满二叉树：${properties.full ? "是" : "否"}`,
    `是否为完全二叉树：${properties.complete ? "是" : "否"}`,
    `是否为平衡二叉树：${properties.balanced ? "是" : "否"}`,
    `是否为二叉搜索树：${properties.bst ? "是" : "否"}`,
  ].join("\n");

  const pathText = targetResult.found
    ? `目标值 ${valueText(targetValue)} 存在，路径：${targetResult.path.map(valueText).join(" -> ")}，层数：第 ${targetResult.depth} 层`
    : `目标值 ${valueText(targetValue)} 不存在`;

  return `二叉树可视化分析器报告

输入：${values.map((value) => (value === null ? "null" : valueText(value))).join(", ")}

遍历结果：
前序遍历：${formatArray(traversals.preorder)}
中序遍历：${formatArray(traversals.inorder)}
后序遍历：${formatArray(traversals.postorder)}
层序遍历：${formatArray(traversals.levelorder)}
非递归前序：${formatArray(traversals.iterativePreorder)}
非递归中序：${formatArray(traversals.iterativeInorder)}
非递归后序：${formatArray(traversals.iterativePostorder)}

结构分析：
节点总数：${stats.nodeCount}
叶子节点数量：${stats.leafCount}
树的高度：${stats.height}
每一层节点数：[${stats.levelCounts.join(", ")}]
最大宽度：${stats.maxWidth}

性质判断：
${propertyText}

路径查询：
${pathText}

文本树形输出：
${treeText}`;
}

function setMessage(text, type = "") {
  els.message.textContent = text;
  els.message.className = `message ${type}`.trim();
}

async function copyReport() {
  if (!latestReport) {
    analyze();
  }
  try {
    await navigator.clipboard.writeText(latestReport);
    setMessage("报告已复制到剪贴板。", "ok");
  } catch (error) {
    setMessage("当前浏览器不允许自动复制，可以手动选择报告内容。", "error");
  }
}

els.analyzeBtn.addEventListener("click", analyze);
els.sampleBtn.addEventListener("click", () => {
  els.treeInput.value = SAMPLE_INPUT;
  els.targetInput.value = "6";
  analyze();
});
els.clearBtn.addEventListener("click", () => {
  els.treeInput.value = "";
  els.targetInput.value = "";
  analyze();
});
els.copyBtn.addEventListener("click", copyReport);
els.targetInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    analyze();
  }
});

analyze();
