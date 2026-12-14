const MODERN_BACKEND = 'https://api.asailor.org/sub?';
const LEGACY_BACKEND = 'https://api.asailor.org/sub?';
const RESERVED_CUSTOM_PARAMS = new Set([
  'target', 'url', 'ver', 'config', 'include', 'exclude', 'filename', 'insert',
  'emoji', 'list', 'tfo', 'scv', 'fdn', 'expand', 'sort', 'append_type', 'udp',
  'new_name', 'clash.doh', 'surge.doh'
]);
const CUSTOM_PARAM_NAME = /^[A-Za-z0-9_.-]+$/;

const clients = [
  {
    group: '推荐客户端（新协议支持更完整）',
    hint: '推荐：适合 OpenClash / Mihomo / Clash Meta，新协议支持更完整',
    items: [
      { label: 'OpenClash / Mihomo / Clash Meta', target: 'clash', modern: true, tip: '推荐默认选择。适合 OpenClash、Mihomo、Clash Meta，支持新协议更完整。' },
      { label: 'Clash Verge Rev', target: 'clash', modern: true, tip: '新版 Mihomo 客户端，推荐使用 Aethersailor 模板。' },
      { label: 'FlClash', target: 'clash', modern: true, tip: '新版 Mihomo 客户端，适合常见 Clash/Mihomo 配置。' },
      { label: 'Nikki', target: 'clash', modern: true, tip: '新版 Mihomo 客户端，可使用规则集模式。' }
    ]
  },
  {
    group: '兼容客户端（老客户端按需选择）',
    hint: '兼容：实际支持哪些协议取决于客户端本身',
    items: [
      { label: 'Clash for Windows', target: 'clash', modern: false, tip: '兼容转换。客户端较旧，新协议支持取决于客户端内核。' },
      { label: 'Clash for Android', target: 'clash', modern: false, tip: '兼容转换。建议确认客户端内核是否支持所用协议。' },
      { label: 'ClashR', target: 'clashr', modern: false, tip: '旧 ClashR 格式，仅适合仍在使用 ClashR 的用户。' },
      { label: 'Surge 4/5', target: 'surge', extra: { ver: '4' }, modern: false, tip: 'Surge 配置格式，默认使用 ver=4。' },
      { label: 'Surge 3', target: 'surge', extra: { ver: '3' }, modern: false, tip: '旧版 Surge 3 配置格式。' },
      { label: 'Quantumult X', target: 'quanx', modern: false, tip: 'Quantumult X 配置格式。' },
      { label: 'Quantumult', target: 'quan', modern: false, tip: 'Quantumult 老版本配置格式。' },
      { label: 'Loon', target: 'loon', modern: false, tip: 'Loon 配置格式。' },
      { label: 'Surfboard', target: 'surfboard', modern: false, tip: 'Surfboard 配置格式。' },
      { label: 'Mellow', target: 'mellow', modern: false, tip: 'Mellow 配置格式，部分新协议可能无有效节点。' },
      { label: 'sing-box', target: 'singbox', modern: false, tip: 'sing-box 配置格式。' },
      { label: 'V2Ray', target: 'v2ray', modern: false, tip: 'V2Ray 格式主要适合 VMess 订阅。' },
      { label: 'Shadowrocket / 通用混合', target: 'mixed', modern: false, tip: '通用混合格式，可用于部分 Shadowrocket 场景。' },
      { label: 'Trojan', target: 'trojan', modern: false, tip: '仅适合 Trojan 节点或订阅。' },
      { label: 'SS', target: 'ss', modern: false, tip: '仅适合 Shadowsocks 节点或订阅。' },
      { label: 'SSD', target: 'ssd', modern: false, tip: '仅适合 ShadowsocksD 订阅。' },
      { label: 'SSR', target: 'ssr', modern: false, tip: '仅适合 ShadowsocksR 节点或订阅。' },
      { label: 'SSR 订阅', target: 'sssub', modern: false, tip: '仅适合 Shadowsocks 节点生成 SSR 订阅格式。' }
    ]
  }
];

const templateGroups = {
  modern: [
    {
      group: 'Aethersailor 推荐模板',
      items: [
        { label: 'Aethersailor 标准模板 默认推荐 大多数用户使用', value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash.ini' },
        { label: 'Aethersailor 轻量模板 低性能路由器 精简分流使用', value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_Lite.ini' },
        { label: 'Aethersailor 全分组模板 重度用户 精细化分流使用', value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_Full.ini' },
        { label: 'Aethersailor 大陆优化模板 大陆网络环境 特殊场景使用', value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_Mainland.ini' },
        { label: 'Aethersailor GFW 精简模板 基础代理分流 极简规则使用', value: 'https://raw.githubusercontent.com/Aethersailor/Custom_OpenClash_Rules/main/cfg/Custom_Clash_GFW.ini' }
      ]
    }
  ],
  legacy: [
    {
      group: 'ACL4SSR 兼容模板',
      items: [
        { label: 'ACL4SSR_Online_Full 全分组 重度用户使用', value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full.ini' },
        { label: 'ACL4SSR_Online_Full_NoAuto 全分组 无自动测速', value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_NoAuto.ini' },
        { label: 'ACL4SSR_Online_Full_AdblockPlus 全分组 更多去广告', value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_AdblockPlus.ini' },
        { label: 'ACL4SSR_Online_Full_Netflix 全分组 奈飞全量', value: 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full_Netflix.ini' }
      ]
    }
  ]
};

const $ = (id) => document.getElementById(id);

function flattenClients() {
  return clients.reduce((items, group) => items.concat(group.items), []);
}

function selectedClient() {
  return flattenClients()[Number($('clientType').value)] || flattenClients()[0];
}

function currentTemplateGroups(client) {
  return client.modern ? templateGroups.modern : templateGroups.legacy;
}

function flattenTemplates(client) {
  return currentTemplateGroups(client).reduce((items, group) => items.concat(group.items), []);
}

function selectedTemplate(client) {
  return flattenTemplates(client)[Number($('remoteConfig').value)];
}

function selectedBackend(client) {
  const customBackend = $('customBackend').value.trim();
  return normalizeBackend(customBackend || (client.modern ? MODERN_BACKEND : LEGACY_BACKEND));
}

function normalizeBackend(value) {
  const backend = value.trim();
  let parsed;

  try {
    parsed = new URL(backend);
  } catch (error) {
    throw new Error('自定义后端地址格式不正确，请填写完整的 http:// 或 https:// 地址。');
  }

  if (!['https:', 'http:'].includes(parsed.protocol)) {
    throw new Error('自定义后端地址只支持 http:// 或 https://。');
  }
  if (parsed.protocol === 'http:' && !['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) {
    throw new Error('生产环境建议使用 https:// 后端地址。');
  }
  if (parsed.username || parsed.password) throw new Error('自定义后端地址不能包含用户名或密码。');
  if (parsed.hash) throw new Error('自定义后端地址不能包含 # 片段。');

  const normalized = parsed.toString();
  if (normalized.endsWith('?') || normalized.endsWith('&')) return normalized;
  if (parsed.search) return normalized + '&';
  return parsed.pathname.endsWith('/') ? normalized + 'sub?' : normalized + '?';
}

function sourceItems(raw) {
  return raw.split(/\r?\n|\|/).map((item) => item.trim()).filter(Boolean);
}

function normalizeSourceUrl(raw, client) {
  const items = sourceItems(raw);
  const providerName = $('providerName').value.trim();
  const canUseProvider = client.target === 'clash' || client.target === 'clashr';

  if (providerName) {
    if (!canUseProvider) throw new Error('Provider 名称只适用于 Clash / ClashR 订阅链接。');
    if (!/^[\u4e00-\u9fa5A-Za-z0-9 _.-]+$/.test(providerName)) {
      throw new Error('Provider 名称只能包含中文、英文、数字、空格、下划线、短横线和点。');
    }
  }

  return items.map((item) => {
    const lowerItem = item.toLowerCase();
    if (!providerName || lowerItem.startsWith('provider:') || lowerItem.startsWith('tag:')) return item;
    if (!/^https?:\/\//i.test(item)) return item;
    return `provider:${providerName},${item}`;
  }).join('|');
}

function addParam(params, name, value) {
  if (value !== undefined && value !== null && value !== '') params.append(name, value);
}


function buildUrl() {
  const client = selectedClient();
  const sourceUrl = normalizeSourceUrl($('sourceUrl').value, client);
  if (!sourceUrl) throw new Error('请先填写订阅链接。');

  const params = new URLSearchParams();
  addParam(params, 'target', client.target);
  addParam(params, 'url', sourceUrl);

  Object.entries(client.extra || {}).forEach(([key, value]) => addParam(params, key, value));

  const customConfig = $('customConfig').value.trim();
  const template = selectedTemplate(client);
  addParam(params, 'config', customConfig || (template ? template.value : ''));
  addParam(params, 'include', $('includeRemarks').value.trim());
  addParam(params, 'exclude', $('excludeRemarks').value.trim());
  addParam(params, 'filename', $('filename').value.trim());

  addParam(params, 'insert', $('insert').checked.toString());
  addParam(params, 'emoji', $('emoji').checked.toString());
  addParam(params, 'tfo', $('tfo').checked.toString());
  addParam(params, 'scv', $('scv').checked.toString());
  addParam(params, 'fdn', $('fdn').checked.toString());
  if (client.modern) addParam(params, 'expand', $('expandRulesets').checked.toString());
  addParam(params, 'sort', $('sort').checked.toString());
  addParam(params, 'append_type', $('appendType').checked.toString());

  if ($('udp').checked) addParam(params, 'udp', 'true');

  if (client.target === 'clash' || client.target === 'clashr') {
    addParam(params, 'new_name', 'true');
    if ($('clashDoh').checked) addParam(params, 'clash.doh', 'true');
  }

  if (client.target === 'surge' && $('surgeDoh').checked) addParam(params, 'surge.doh', 'true');

  const customParamNames = new Set();
  document.querySelectorAll('[data-param-row]').forEach((row) => {
    const name = row.querySelector('[data-param-name]').value.trim();
    const value = row.querySelector('[data-param-value]').value.trim();
    const normalizedName = name.toLowerCase();

    if (!name && value) throw new Error('自定义参数名不能为空。');
    if (name && !value) throw new Error(`自定义参数 ${name} 的参数值不能为空。`);
    if (!name && !value) return;
    if (!CUSTOM_PARAM_NAME.test(name)) throw new Error(`自定义参数名只能包含英文、数字、点、下划线和短横线：${name}`);
    if (RESERVED_CUSTOM_PARAMS.has(normalizedName)) throw new Error(`自定义参数不能覆盖内置参数：${name}`);
    if (customParamNames.has(normalizedName)) throw new Error(`自定义参数重复：${name}`);

    customParamNames.add(normalizedName);
    addParam(params, name, value);
  });

  return selectedBackend(client) + params.toString();
}

function fillClientSelect() {
  const select = $('clientType');
  let index = 0;
  clients.forEach((group) => {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.group;
    if (group.hint) {
      const hint = document.createElement('option');
      hint.disabled = true;
      hint.textContent = group.hint;
      optgroup.appendChild(hint);
    }
    group.items.forEach((item) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = item.label;
      optgroup.appendChild(option);
      index += 1;
    });
    select.appendChild(optgroup);
  });
}

function fillTemplateSelect(client = selectedClient()) {
  const select = $('remoteConfig');
  select.innerHTML = '';
  let index = 0;
  currentTemplateGroups(client).forEach((group) => {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.group;
    group.items.forEach((item) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = item.label;
      optgroup.appendChild(option);
      index += 1;
    });
    select.appendChild(optgroup);
  });
  select.selectedIndex = 0;
}

function refreshClientTip() {
  const client = selectedClient();
  fillTemplateSelect(client);
  if (!client.modern) $('expandRulesets').checked = false;
  if (client.target !== 'clash' && client.target !== 'clashr') $('providerName').value = '';
  $('ruleProviderRow').style.display = client.modern ? 'grid' : 'none';
  $('providerNameRow').style.display = client.target === 'clash' || client.target === 'clashr' ? 'grid' : 'none';
  $('clashDohWrap').style.display = client.target === 'clash' || client.target === 'clashr' ? 'inline-flex' : 'none';
  $('surgeDohWrap').style.display = client.target === 'surge' ? 'inline-flex' : 'none';
  $('remoteConfigRow').style.display = 'grid';
  $('remoteConfigHelp').textContent = client.modern
    ? '新版客户端使用新版后端，推荐 Aethersailor 模板。'
    : '兼容客户端自动使用兼容后端，显示 ACL4SSR 兼容模板。';
}

function addCustomParamRow() {
  const row = document.createElement('div');
  row.className = 'param-row';
  row.setAttribute('data-param-row', '');
  row.innerHTML = `
    <input data-param-name type="text" placeholder="参数名">
    <input data-param-value type="text" placeholder="参数值">
    <button class="btn danger" type="button" title="删除">×</button>
  `;
  row.querySelector('button').addEventListener('click', () => {
    row.remove();
    if (!$('customParams').children.length) $('customParamBox').classList.remove('show');
  });
  $('customParams').appendChild(row);
}

function showMessage(id, text) {
  const target = $(id);
  const other = id === 'toast' ? $('error') : $('toast');
  other.classList.remove('show');
  target.textContent = text;
  target.classList.add('show');
  window.clearTimeout(target._timer);
  target._timer = window.setTimeout(() => target.classList.remove('show'), 2600);
}

async function copyResult() {
  const value = $('resultUrl').value;
  if (!value) {
    showMessage('error', '请先生成订阅链接。');
    return;
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(value);
      showMessage('toast', '订阅链接已复制。');
      return;
    }
    $('resultUrl').select();
    if (document.execCommand('copy')) {
      showMessage('toast', '订阅链接已复制。');
      return;
    }
    throw new Error('copy failed');
  } catch (error) {
    showMessage('error', '复制失败，请手动选中链接复制。');
  }
}


function configExtension(client) {
  const extensions = {
    clash: 'yaml', clashr: 'yaml', surge: 'conf', quanx: 'conf',
    quan: 'conf', loon: 'conf', surfboard: 'conf', mellow: 'conf',
    singbox: 'json', v2ray: 'json', mixed: 'txt', trojan: 'txt',
    ss: 'txt', ssd: 'txt', ssr: 'txt', sssub: 'txt'
  };
  return extensions[client.target] || 'txt';
}

function safeFileName(name) {
  return (name || '订阅配置')
    .replace(/[\\\\/:*?"<>|\\x00-\\x1f]/g, '_')
    .replace(/[. ]+$/g, '')
    .slice(0, 100) || '订阅配置';
}

function filenameFromDisposition(disposition) {
  if (!disposition) return '';
  const utf8 = disposition.match(/filename\\*=UTF-8''([^;]+)/i);
  if (utf8) {
    try { return decodeURIComponent(utf8[1].replace(/["']/g, '')); } catch (_) {}
  }
  const normal = disposition.match(/filename="?([^";]+)"?/i);
  return normal ? normal[1] : '';
}

async function downloadConfig() {
  const url = $('resultUrl').value.trim();
  if (!url) {
    showMessage('error', '请先生成订阅链接。');
    return;
  }

  const button = $('downloadBtn');
  button.disabled = true;
  button.textContent = '正在下载…';

  try {
    const response = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`转换后端返回 HTTP ${response.status}`);
    }

    const blob = await response.blob();
    if (!blob.size) throw new Error('后端返回的配置文件为空。');

    const client = selectedClient();
    const extension = configExtension(client);
    const requestedName = $('filename').value.trim();
    let fileName = filenameFromDisposition(response.headers.get('content-disposition'));
    if (!fileName) {
      fileName = safeFileName(requestedName || '订阅配置');
      if (!/\\.[a-z0-9]{1,8}$/i.test(fileName)) fileName += `.${extension}`;
    } else {
      fileName = safeFileName(fileName);
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    showMessage('toast', `配置文件已开始下载：${fileName}`);
  } catch (error) {
    // Cross-origin fetch may be blocked when the conversion backend does not
    // allow this page's origin. Open the generated conversion URL as a fallback.
    const fallback = document.createElement('a');
    fallback.href = url;
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    fallback.click();
    showMessage('error', '浏览器无法直接读取转换结果（可能是后端跨域限制）。已尝试在新标签页打开配置链接；如显示配置内容，可使用浏览器“另存为”保存。');
  } finally {
    button.disabled = false;
    button.textContent = '下载配置文件';
  }
}

function clearForm() {
  $('clientType').selectedIndex = 0;
  $('remoteConfig').selectedIndex = 0;
  $('sourceUrl').value = '';
  $('includeRemarks').value = '';
  $('excludeRemarks').value = '';
  $('filename').value = '';
  $('providerName').value = '';
  $('customConfig').value = '';
  $('customBackend').value = '';
  $('resultUrl').value = '';
  $('downloadBtn').disabled = true;
  $('customParams').innerHTML = '';
  $('customParamBox').classList.remove('show');
  $('emoji').checked = true;
  $('scv').checked = true;
  $('udp').checked = false;
  $('appendType').checked = false;
  $('sort').checked = false;
  $('fdn').checked = false;
  $('tfo').checked = false;
  $('insert').checked = false;
  $('clashDoh').checked = false;
  $('surgeDoh').checked = false;
  $('expandRulesets').checked = false;
  $('advancedPanel').classList.remove('show');
  $('advancedToggle').textContent = '展开高级设置';
  refreshClientTip();
  showMessage('toast', '已清空。');
}

function init() {
  fillClientSelect();
  refreshClientTip();

  $('clientType').addEventListener('change', refreshClientTip);
  $('advancedToggle').addEventListener('click', () => {
    const panel = $('advancedPanel');
    panel.classList.toggle('show');
    $('advancedToggle').textContent = panel.classList.contains('show') ? '收起高级设置' : '展开高级设置';
  });
  $('addParam').addEventListener('click', () => {
    $('customParamBox').classList.add('show');
    addCustomParamRow();
  });
  $('generateBtn').addEventListener('click', async () => {
    try {
      $('resultUrl').value = buildUrl();
      $('downloadBtn').disabled = false;
      await copyResult();
    } catch (error) {
      showMessage('error', error.message);
    }
  });
  $('copyBtn').addEventListener('click', copyResult);
  $('downloadBtn').addEventListener('click', downloadConfig);
  $('clearBtn').addEventListener('click', clearForm);
}

init();
