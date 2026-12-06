window.__ModuleLoader__.load({
  id: 'dsh-skill-rules',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React

    const API = '/skill-rules/api'
    const PANEL_ID = 'dsh-skill-rules'
    const NS = 'skillRules'
    const EMPTY_SNAPSHOT = { current: undefined, ids: [], byId: {}, items: [] }

    const zh = {
      'panel': '技能与规则',
      'tab.skills': '技能',
      'tab.rules': '规则',
      'action.refresh': '刷新',
      'action.retry': '重试',
      'action.close': '关闭',
      'action.save': '保存',
      'action.saving': '保存中…',
      'action.cancel': '取消',
      'action.edit': '编辑',
      'action.create': '创建',
      'action.view': '查看内容',
      'action.hide': '收起',
      'common.loading': '正在读取…',
      'common.empty': '没有内容',
      'common.bytes': '字节',
      'common.noWorkspace': '未选择工作区',
      'common.error': '操作失败',
      'skill.search': '搜索技能名称或描述…',
      'skill.filter.all': '全部',
      'skill.filter.on': '已启用',
      'skill.filter.off': '已停用',
      'skill.summary': '共 {n} 个技能',
      'skill.group.project': '项目',
      'skill.group.custom': '自定义',
      'skill.group.user': '用户',
      'skill.group.bundled': '内置',
      'skill.group.runtime': '插件',
      'skill.group.other': '其他',
      'skill.empty': '没有匹配的技能',
      'skill.unavailable': '当前环境没有技能注册表。',
      'skill.enabled': '已启用',
      'skill.disabled': '已停用',
      'skill.partial': '仅手动',
      'skill.modelOnly': '仅模型',
      'skill.toggle.on': '启用这个技能',
      'skill.toggle.off': '停用这个技能',
      'skill.path': '路径',
      'skill.provider': '提供方',
      'skill.source': '来源',
      'skill.flags': '调用方式',
      'skill.modelFlag': '模型自动调用',
      'skill.userFlag': '斜杠命令调用',
      'skill.runtimeLocked': '由插件在运行时注册，没有可切换的文件。',
      'skill.archiveLocked': '位于只读应用归档中，无法用用户目录占位覆盖。',
      'skill.fileLocked': '技能文件不可写，无法停用。',
      'skill.readonlyBadge': '只读',
      'skill.shadowNote': '此项通过用户技能目录中的停用占位隐藏；启用会删除占位并恢复原技能。',
      'skill.effectNote': '开关从下一轮对话开始生效。',
      'skill.verifyFailed': '已写入，但技能目录尚未刷新；请点刷新确认。',
      'skill.noSessionScope': '未绑定会话，只显示全局技能。打开一个会话后，用户与预设技能才会出现。',
      'skill.reason.inspectFailed': '读取技能状态失败，暂时无法切换。',
      'skill.preview.loading': '正在读取 SKILL.md…',
      'skill.preview.failed': '读取内容失败',
      'skill.preview.truncated': '内容过长，只显示前 512 KiB。',
      'skill.complete.false': '技能目录未完整读取，列表可能缺少条目。',
      'rules.title': 'AGENTS.md 规则',
      'rules.intro': '全局规则先加载，项目规则从项目根目录逐级加载到当前工作目录。只读取实际存在的文件。',
      'rules.global': '全局规则（所有会话）',
      'rules.project': '项目规则（当前工作区）',
      'rules.projectRoot': '项目根',
      'rules.cwd': '当前目录',
      'rules.emptyGlobal': '还没有全局规则。创建 ~/.dsh/AGENTS.md 后，所有会话都会加载它。',
      'rules.emptyProject': '当前工作区还没有 AGENTS.md 或 CLAUDE.md。',
      'rules.createAt': '在{where}创建 AGENTS.md',
      'rules.createAtRoot': '项目根目录',
      'rules.createAtCwd': '当前目录',
      'rules.order': '生效顺序',
      'rules.unsaved': '未保存',
      'rules.saved': '已保存',
      'rules.created': '已创建，写入规则后保存。',
      'rules.tooLarge': '文件过大，无法在面板内编辑。请用外部编辑器打开。',
      'rules.emptyFile': '这个文件还是空的。写入规则后保存。',
      'rules.effectNote': '保存后，新会话会加载新内容；当前会话可能要到下一次文件读取/编辑或恢复会话后才刷新。',
      'rules.discard': '有未保存的修改，确定放弃吗？',
      'rules.noWorkspaceProject': '没有工作区，项目规则链不可用。',
      'rules.globalHome': 'Harness 全局',
      'rules.sharedHome': '共享 Agents',
      'rules.noWorkspace': '先打开一个会话或选择工作区，才能定位项目规则链。',
      'footnote': '技能开关修改的是 SKILL.md 的调用标记；内置技能使用用户目录中的停用占位。',
    }

    const en = {
      'panel': 'Skills & rules',
      'tab.skills': 'Skills',
      'tab.rules': 'Rules',
      'action.refresh': 'Refresh',
      'action.retry': 'Retry',
      'action.close': 'Close',
      'action.save': 'Save',
      'action.saving': 'Saving…',
      'action.cancel': 'Cancel',
      'action.edit': 'Edit',
      'action.create': 'Create',
      'action.view': 'View content',
      'action.hide': 'Hide',
      'common.loading': 'Loading…',
      'common.empty': 'Nothing here',
      'common.bytes': 'bytes',
      'common.noWorkspace': 'No workspace selected',
      'common.error': 'Operation failed',
      'skill.search': 'Search skills by name or description…',
      'skill.filter.all': 'All',
      'skill.filter.on': 'Enabled',
      'skill.filter.off': 'Disabled',
      'skill.summary': '{n} skills',
      'skill.group.project': 'Project',
      'skill.group.custom': 'Custom',
      'skill.group.user': 'User',
      'skill.group.bundled': 'Bundled',
      'skill.group.runtime': 'Plugin',
      'skill.group.other': 'Other',
      'skill.empty': 'No matching skills',
      'skill.unavailable': 'No skill registry is available in this environment.',
      'skill.enabled': 'Enabled',
      'skill.disabled': 'Disabled',
      'skill.partial': 'Manual only',
      'skill.modelOnly': 'Model only',
      'skill.toggle.on': 'Enable this skill',
      'skill.toggle.off': 'Disable this skill',
      'skill.path': 'Path',
      'skill.provider': 'Provider',
      'skill.source': 'Source',
      'skill.flags': 'Invocation',
      'skill.modelFlag': 'Model invocable',
      'skill.userFlag': 'Slash command invocable',
      'skill.runtimeLocked': 'Registered by a plugin at runtime; there is no file to toggle.',
      'skill.archiveLocked': 'Shipped read-only inside the app archive and cannot be shadowed from the user root.',
      'skill.fileLocked': 'The skill file is not writable, so it cannot be disabled.',
      'skill.readonlyBadge': 'Read-only',
      'skill.shadowNote': 'Hidden by a disabled placeholder in the user skills folder. Enabling removes the placeholder and restores the original.',
      'skill.effectNote': 'The toggle applies from the next turn.',
      'skill.verifyFailed': 'The change was written, but the skill catalog did not refresh yet; press Refresh to confirm.',
      'skill.noSessionScope': 'No session is bound, so only global skills are shown. Open a session to see user and preset skills.',
      'skill.reason.inspectFailed': 'The skill state could not be read, so it cannot be toggled right now.',
      'skill.preview.loading': 'Reading SKILL.md…',
      'skill.preview.failed': 'Failed to read content',
      'skill.preview.truncated': 'Content is long; only the first 512 KiB is shown.',
      'skill.complete.false': 'Skill discovery was incomplete; some entries may be missing.',
      'rules.title': 'AGENTS.md rules',
      'rules.intro': 'Global rules load first, then project rules from the project root down to the current working directory. Only files that exist are read.',
      'rules.global': 'Global rules (all sessions)',
      'rules.project': 'Project rules (current workspace)',
      'rules.projectRoot': 'Project root',
      'rules.cwd': 'Current directory',
      'rules.emptyGlobal': 'No global rules yet. Create ~/.dsh/AGENTS.md and every session will load it.',
      'rules.emptyProject': 'This workspace has no AGENTS.md or CLAUDE.md yet.',
      'rules.createAt': 'Create AGENTS.md at {where}',
      'rules.createAtRoot': 'project root',
      'rules.createAtCwd': 'current directory',
      'rules.order': 'Load order',
      'rules.unsaved': 'Unsaved',
      'rules.saved': 'Saved',
      'rules.created': 'Created. Write your rules and save.',
      'rules.tooLarge': 'This file is too large to edit in the panel. Open it in an external editor.',
      'rules.emptyFile': 'This file is empty. Write rules and save.',
      'rules.effectNote': 'After saving, a new session loads the new content; the current session may refresh only after the next file read/edit or a resume.',
      'rules.discard': 'Discard unsaved changes?',
      'rules.noWorkspaceProject': 'No workspace, so the project rule chain is unavailable.',
      'rules.globalHome': 'Harness home',
      'rules.sharedHome': 'Shared agents home',
      'rules.noWorkspace': 'Open a session or select a workspace to locate the project rule chain.',
      'footnote': 'Skill toggles edit the invocation flags in SKILL.md; bundled skills use a disabled placeholder in the user skills folder.',
    }

    const DICT = { zh, en }

    const CSS = `
.skr-root{height:100%;min-height:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1a1a1a);font-size:13px;line-height:1.45}
.skr-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
.skr-shell{max-width:960px;margin:0 auto;padding:26px 28px 48px;box-sizing:border-box}
.skr-header{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin-bottom:14px}
.skr-titlewrap{min-width:0;display:flex;flex-direction:column;gap:5px}
.skr-titleline{display:flex;align-items:center;gap:9px;min-width:0}
.skr-title{font-size:20px;font-weight:500;letter-spacing:.1px;margin:0;white-space:nowrap}
.skr-cwd{display:flex;align-items:center;gap:5px;min-width:0;color:var(--dsw-alias-label-tertiary,#999);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skr-cwd code{font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:11px;color:var(--dsw-alias-label-secondary,#666);overflow:hidden;text-overflow:ellipsis}
.skr-iconbtn{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary,#666);cursor:pointer;font-family:inherit;padding:0;flex:none}
.skr-iconbtn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#111)}
.skr-iconbtn:disabled{opacity:.4;cursor:default}
.skr-tabs{display:flex;align-items:center;gap:4px;border-bottom:1px solid var(--dsw-alias-border-l2,#e6e6e6);margin-bottom:16px}
.skr-tab{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#666);font-family:inherit;font-size:13px;padding:7px 10px 9px;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;display:inline-flex;align-items:center;gap:6px}
.skr-tab:hover{color:var(--dsw-alias-label-primary,#111)}
.skr-tab[aria-selected="true"]{color:var(--dsw-alias-label-primary,#111);border-bottom-color:var(--dsw-alias-state-business-primary,#4d6bfe);font-weight:600}
.skr-tabcount{font-size:10.5px;font-weight:600;color:var(--dsw-alias-label-tertiary,#999);background:var(--dsw-alias-bg-layer-2,#f4f4f4);padding:1px 5px;border-radius:999px;font-variant-numeric:tabular-nums}
.skr-banner{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:8px;margin-bottom:12px;font-size:12px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d33) 8%,transparent);color:var(--dsw-alias-state-error-primary,#d33)}
.skr-banner.info{background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 8%,transparent);color:var(--dsw-alias-label-secondary,#555)}
.skr-banner span{flex:1;min-width:0;overflow-wrap:anywhere}
.skr-banner button{appearance:none;border:0;background:transparent;color:inherit;cursor:pointer;font-family:inherit;font-size:14px;line-height:1;padding:0 2px;opacity:.7}
.skr-banner button:hover{opacity:1}
.skr-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.skr-search{position:relative;display:flex;align-items:center;flex:1;min-width:180px;max-width:360px}
.skr-search svg{position:absolute;left:9px;color:var(--dsw-alias-label-tertiary,#9a9a9a);pointer-events:none}
.skr-search input{width:100%;height:30px;padding:0 10px 0 30px;border-radius:8px;border:1px solid var(--dsw-alias-border-l4,#e2e2e2);background:transparent;color:var(--dsw-alias-label-primary,#1a1a1a);font-size:12.5px;font-family:inherit;outline:none}
.skr-search input::placeholder{color:var(--dsw-alias-label-tertiary,#aaa)}
.skr-search input:focus{border-color:var(--dsw-alias-state-business-primary,#4d6bfe)}
.skr-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f5f5f5);border:1px solid var(--dsw-alias-border-l2,#e6e6e6)}
.skr-seg button{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#666);font-family:inherit;font-size:11.5px;padding:3px 9px;border-radius:6px;cursor:pointer;white-space:nowrap}
.skr-seg button[aria-pressed="true"]{background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#111);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.skr-hint{color:var(--dsw-alias-label-tertiary,#999);font-size:11px}
.skr-group{border:1px solid var(--dsw-alias-border-l2,#e6e6e6);border-radius:12px;overflow:hidden;margin-bottom:12px;background:var(--dsw-alias-bg-layer-1,#fff)}
.skr-grouphead{display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--dsw-alias-bg-layer-2,#f7f7f7);cursor:pointer;user-select:none;border:0;width:100%;font:inherit;color:inherit;text-align:left}
.skr-grouphead:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045))}
.skr-grouptitle{font-size:12.5px;font-weight:600;white-space:nowrap}
.skr-groupcount{color:var(--dsw-alias-label-tertiary,#999);font-size:11px;font-variant-numeric:tabular-nums;margin-left:auto;white-space:nowrap}
.skr-chev{display:inline-flex;color:var(--dsw-alias-label-tertiary,#999);transition:transform .12s;flex:none}
.skr-chev.closed{transform:rotate(-90deg)}
.skr-groupbody{padding:4px 6px 6px}
.skr-skill{display:flex;align-items:flex-start;gap:10px;padding:9px 8px;border-radius:8px;cursor:pointer;outline:none;position:relative}
.skr-skill:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045))}
.skr-skill:focus-visible{box-shadow:inset 0 0 0 1.5px var(--dsw-alias-state-business-primary,#4d6bfe)}
.skr-skill.is-off .skr-name{color:var(--dsw-alias-label-secondary,#777)}
.skr-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.skr-nameline{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}
.skr-name{font-size:12.8px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);letter-spacing:-.1px}
.skr-desc{color:var(--dsw-alias-label-secondary,#777);font-size:12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.skr-path{display:flex;align-items:center;gap:4px;color:var(--dsw-alias-label-tertiary,#a0a0a0);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.skr-path code{font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);overflow:hidden;text-overflow:ellipsis}
.skr-badges{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.skr-badge{display:inline-flex;align-items:center;gap:3px;font-size:10px;line-height:1.5;padding:0 5px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,#e5e5e5);color:var(--dsw-alias-label-tertiary,#999);white-space:nowrap;background:var(--dsw-alias-bg-base,#fff)}
.skr-badge.on{color:var(--dsw-alias-state-business-primary,#4d6bfe);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 8%,transparent)}
.skr-badge.warn{color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 70%,#000);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 25%,transparent)}
.skr-switch{width:34px;height:20px;border-radius:999px;background:var(--dsw-alias-border-l4,#d8d8d8);border:1px solid transparent;position:relative;cursor:pointer;padding:0;flex:none;margin-top:1px;transition:background .15s}
.skr-switch .knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:transform .15s;box-shadow:0 1px 2px rgba(0,0,0,.18)}
.skr-switch.on{background:var(--dsw-alias-state-business-primary,#4d6bfe)}
.skr-switch.on .knob{transform:translateX(14px)}
.skr-switch:disabled{opacity:.45;cursor:not-allowed}
.skr-switch:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4d6bfe);outline-offset:2px}
.skr-spin{width:12px;height:12px;border:2px solid var(--dsw-alias-border-l4,#ddd);border-top-color:var(--dsw-alias-label-secondary,#888);border-radius:50%;animation:skr-spin .8s linear infinite;display:inline-block;flex:none}
@keyframes skr-spin{to{transform:rotate(360deg)}}
.skr-detail{padding:2px 10px 12px 48px;display:flex;flex-direction:column;gap:8px;cursor:default}
.skr-meta{display:grid;grid-template-columns:72px minmax(0,1fr);gap:3px 10px;font-size:11.5px}
.skr-meta dt{color:var(--dsw-alias-label-tertiary,#999);margin:0}
.skr-meta dd{margin:0;color:var(--dsw-alias-label-secondary,#666);overflow-wrap:anywhere}
.skr-meta code{font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:11px}
.skr-flags{display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-secondary,#666)}
.skr-flags b{font-weight:500;color:var(--dsw-alias-label-primary,#222)}
.skr-flag{display:inline-flex;align-items:center;gap:4px}
.skr-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-border-l4,#ccc);display:inline-block}
.skr-dot.on{background:var(--dsw-alias-state-business-primary,#4d6bfe)}
.skr-note{font-size:11.5px;color:var(--dsw-alias-label-secondary,#666);background:var(--dsw-alias-bg-layer-2,#f7f7f7);border-radius:7px;padding:7px 9px;line-height:1.5}
.skr-note.warn{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d33) 6%,transparent);color:var(--dsw-alias-state-error-primary,#c22)}
.skr-pre{max-height:340px;overflow:auto;margin:0;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f7f7f7);border:1px solid var(--dsw-alias-border-l2,#ececec);color:var(--dsw-alias-label-primary,#222);font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:11.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word}
.skr-sectionhead{display:flex;align-items:center;gap:8px;margin:18px 0 8px;min-height:22px}
.skr-sectionhead:first-child{margin-top:0}
.skr-sectiontitle{font-size:12.5px;font-weight:600}
.skr-sectionmeta{color:var(--dsw-alias-label-tertiary,#999);font-size:11px}
.skr-create{margin-left:auto;appearance:none;border:1px solid var(--dsw-alias-border-l2,#e2e2e2);background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-secondary,#666);border-radius:7px;font-family:inherit;font-size:11.5px;padding:3px 9px;cursor:pointer;white-space:nowrap}
.skr-create:hover{color:var(--dsw-alias-label-primary,#111);border-color:var(--dsw-alias-border-l4,#cfcfcf);background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.04))}
.skr-rules-intro{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f7f7f7);color:var(--dsw-alias-label-secondary,#666);font-size:11.5px;line-height:1.55;margin-bottom:6px}
.skr-rules-intro b{color:var(--dsw-alias-label-primary,#222);font-weight:600}
.skr-rule{border:1px solid var(--dsw-alias-border-l2,#e6e6e6);border-radius:10px;margin-bottom:8px;background:var(--dsw-alias-bg-layer-1,#fff);overflow:hidden}
.skr-rulehead{display:flex;align-items:center;gap:10px;padding:9px 11px;cursor:pointer;border:0;width:100%;background:transparent;font:inherit;color:inherit;text-align:left}
.skr-rulehead:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.04))}
.skr-order{width:20px;height:20px;border-radius:50%;background:var(--dsw-alias-bg-layer-2,#f2f2f2);color:var(--dsw-alias-label-tertiary,#999);font-size:10px;font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;justify-content:center;flex:none}
.skr-rulemeta{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.skr-rulelabel{font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skr-rulepath{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#a0a0a0);font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skr-rulesize{color:var(--dsw-alias-label-tertiary,#a0a0a0);font-size:10.5px;white-space:nowrap;flex:none;font-variant-numeric:tabular-nums}
.skr-editor{padding:0 11px 11px;display:flex;flex-direction:column;gap:8px}
.skr-editor textarea{width:100%;min-height:260px;resize:vertical;box-sizing:border-box;padding:10px 11px;border-radius:8px;border:1px solid var(--dsw-alias-border-l4,#ddd);background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1a1a1a);font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:12px;line-height:1.6;outline:none}
.skr-editor textarea:focus{border-color:var(--dsw-alias-state-business-primary,#4d6bfe);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 12%,transparent)}
.skr-editor-actions{display:flex;align-items:center;gap:8px}
.skr-editor-actions .skr-hint{flex:1;min-width:0;overflow-wrap:anywhere}
.skr-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2,#ddd);background:transparent;color:var(--dsw-alias-label-secondary,#666);border-radius:7px;padding:5px 12px;font-family:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.skr-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#111)}
.skr-btn:disabled{opacity:.45;cursor:default}
.skr-btn.primary{background:var(--dsw-alias-button-primary-fill,#4d6bfe);border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff)}
.skr-btn.primary:hover{background:var(--dsw-alias-button-primary-fill,#4d6bfe);filter:brightness(1.05)}
.skr-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:34px 14px;color:var(--dsw-alias-label-tertiary,#a0a0a0);font-size:12px;text-align:center;border:1px dashed var(--dsw-alias-border-l4,#ddd);border-radius:10px;margin-bottom:10px}
.skr-empty svg{opacity:.45}
.skr-footnote{margin-top:18px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2,#eee);color:var(--dsw-alias-label-tertiary,#aaa);font-size:10.5px;line-height:1.6}
.skr-loading{display:flex;align-items:center;justify-content:center;gap:9px;padding:50px 10px;color:var(--dsw-alias-label-tertiary,#999);font-size:12px}
@media (max-width:640px){.skr-shell{padding:20px 16px 40px}.skr-detail{padding-left:12px}.skr-meta{grid-template-columns:64px minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.skr-spin{animation:none}.skr-switch,.skr-switch .knob,.skr-chev{transition:none}}
`

    function rpc(method, args) {
      return fetch(API, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ method, args: args || {} }),
      }).then(async (response) => {
        const data = await response.json().catch(() => null)
        if (!data || data.ok !== true) {
          throw new Error((data && data.error) || 'request failed')
        }
        return data.result
      })
    }

    function useStore(store) {
      return useSyncExternalStore(
        useCallback((notify) => (store && store.subscribe ? store.subscribe(notify) : () => {}), [store]),
        useCallback(() => (store && store.getSnapshot ? store.getSnapshot() : EMPTY_SNAPSHOT), [store]),
        useCallback(() => (store && store.getSnapshot ? store.getSnapshot() : EMPTY_SNAPSHOT), [store]),
      )
    }

    function iconSize(props) {
      return props && props.size ? props.size : 16
    }

    function PanelIcon(props) {
      const size = iconSize(props)
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
        style: { display: 'block' },
      },
        h('rect', { x: 1.6, y: 2.6, width: 9.4, height: 10.8, rx: 2, stroke: 'currentColor', strokeWidth: 1.25 }),
        h('path', { d: 'M4.2 5.6h4M4.2 8h3M4.2 10.4h2', stroke: 'currentColor', strokeWidth: 1.15, strokeLinecap: 'round', opacity: 0.72 }),
        h('path', { d: 'M11.6 2.2l.55 1.4 1.4.55-1.4.55-.55 1.4-.55-1.4-1.4-.55 1.4-.55.55-1.4z', fill: 'currentColor', opacity: 0.85 }),
      )
    }

    function SearchIcon() {
      return h('svg', { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('circle', { cx: 7, cy: 7, r: 4.2, stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M10.2 10.2 13.5 13.5', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' }),
      )
    }

    function Chevron({ open }) {
      return h('span', { className: 'skr-chev' + (open ? '' : ' closed') },
        h('svg', { width: 10, height: 10, viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': true },
          h('path', { d: 'M2.5 3.8 5 6.2l2.5-2.4', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        ),
      )
    }

    function RefreshIcon() {
      return h('svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M13 8a5 5 0 1 1-1.5-3.55', stroke: 'currentColor', strokeWidth: 1.35, strokeLinecap: 'round' }),
        h('path', { d: 'M13.2 2.6v3.1h-3.1', stroke: 'currentColor', strokeWidth: 1.35, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function EmptyIcon() {
      return h('svg', { width: 40, height: 36, viewBox: '0 0 40 36', fill: 'none', 'aria-hidden': true },
        h('rect', { x: 5.5, y: 6.5, width: 29, height: 23, rx: 5, stroke: 'currentColor', strokeWidth: 1.4 }),
        h('path', { d: 'M11 14h13M11 19h9M11 24h5', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', opacity: 0.65 }),
      )
    }

    function Switch({ checked, disabled, onChange, label }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        title: label,
        className: 'skr-switch' + (checked ? ' on' : ''),
        disabled: Boolean(disabled),
        onClick: (event) => { event.stopPropagation(); onChange(!checked) },
      }, h('span', { className: 'knob' }))
    }

    function formatBytes(bytes) {
      if (typeof bytes !== 'number' || !Number.isFinite(bytes)) return ''
      if (bytes < 1024) return bytes + ' B'
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KiB'
      return (bytes / (1024 * 1024)).toFixed(1) + ' MiB'
    }

    function formatCwd(cwd) {
      if (typeof cwd !== 'string' || cwd === '') return ''
      const home = '~'
      return cwd.replace(/^[A-Za-z]:\\Users\\[^\\]+/i, home).replace(/^\/home\/[^/]+/, home)
    }

    function lockedReasonKey(reason) {
      if (reason === 'runtime') return 'skill.runtimeLocked'
      if (reason === 'archive-readonly') return 'skill.archiveLocked'
      if (reason === 'inspect-failed') return 'skill.reason.inspectFailed'
      return 'skill.fileLocked'
    }

    function sourceLabelKey(group) {
      const keys = {
        project: 'skill.group.project',
        custom: 'skill.group.custom',
        user: 'skill.group.user',
        bundled: 'skill.group.bundled',
        runtime: 'skill.group.runtime',
        other: 'skill.group.other',
      }
      return keys[group] || 'skill.group.other'
    }

    const GROUP_ORDER = ['project', 'custom', 'user', 'bundled', 'runtime', 'other']

    function SkillDetail({ row, cwd, sessionId, t }) {
      const [state, setState] = useState({ status: 'loading' })
      useEffect(() => {
        let cancelled = false
        setState({ status: 'loading' })
        rpc('skillContent', { name: row.name, cwd, sessionId }).then((result) => {
          if (!cancelled) setState({ status: 'ready', result })
        }).catch((error) => {
          if (!cancelled) setState({ status: 'error', error: error.message })
        })
        return () => { cancelled = true }
      }, [row.name, cwd, sessionId])

      return h('div', { className: 'skr-detail' },
        h('dl', { className: 'skr-meta' },
          h('dt', null, t('skill.path')),
          h('dd', null, row.path ? h('code', { title: row.path }, row.path) : h('span', null, '—')),
          h('dt', null, t('skill.provider')),
          h('dd', null, h('code', null, row.provider || '—')),
          h('dt', null, t('skill.source')),
          h('dd', null, row.source || '—'),
        ),
        h('div', { className: 'skr-flags' },
          h('span', { className: 'skr-flag' },
            h('span', { className: 'skr-dot' + (row.modelInvocable ? ' on' : '') }),
            t('skill.modelFlag'), ' · ', h('b', null, row.modelInvocable ? 'on' : 'off'),
          ),
          h('span', { className: 'skr-flag' },
            h('span', { className: 'skr-dot' + (row.userInvocable ? ' on' : '') }),
            t('skill.userFlag'), ' · ', h('b', null, row.userInvocable ? 'on' : 'off'),
          ),
        ),
        !row.toggleable ? h('div', { className: 'skr-note warn' }, t(lockedReasonKey(row.reason))) : null,
        row.managedShadow ? h('div', { className: 'skr-note' }, t('skill.shadowNote')) : null,
        row.whenToUse ? h('div', { className: 'skr-note' }, row.whenToUse) : null,
        state.status === 'loading'
          ? h('div', { className: 'skr-loading', style: { padding: '14px 0' } }, h('span', { className: 'skr-spin' }), t('skill.preview.loading'))
          : state.status === 'error'
            ? h('div', { className: 'skr-note warn' }, t('skill.preview.failed') + '：' + state.error)
            : h('div', null,
                state.result.truncated ? h('div', { className: 'skr-hint', style: { marginBottom: '5px' } }, t('skill.preview.truncated')) : null,
                h('pre', { className: 'skr-pre' }, state.result.content),
              ),
      )
    }

    function SkillRow({ row, expanded, busy, onExpand, onToggle, cwd, sessionId, t }) {
      const disabled = !row.toggleable || busy
      const toggleLabel = row.toggleable
        ? (row.enabled ? t('skill.toggle.off') : t('skill.toggle.on'))
        : (row.reason === 'runtime' ? t('skill.runtimeLocked') : row.reason === 'archive-readonly' ? t('skill.archiveLocked') : t('skill.fileLocked'))
      return h('div', { className: 'skr-skillwrap' },
        h('div', {
          className: 'skr-skill' + (row.enabled ? '' : ' is-off'),
          role: 'button',
          tabIndex: 0,
          'aria-expanded': expanded ? 'true' : 'false',
          onClick: () => onExpand(row.name),
          onKeyDown: (event) => {
            if (event.target !== event.currentTarget) return
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onExpand(row.name)
            }
          },
        },
          h('div', { className: 'skr-main' },
            h('div', { className: 'skr-nameline' },
              h('span', { className: 'skr-name' }, row.name),
              row.partial ? h('span', { className: 'skr-badge warn' }, t(row.modelInvocable ? 'skill.modelOnly' : 'skill.partial')) : null,
              !row.toggleable ? h('span', { className: 'skr-badge' }, t('skill.readonlyBadge')) : null,
            ),
            h('div', { className: 'skr-desc' }, row.description || ''),
            row.path ? h('div', { className: 'skr-path' }, h('code', { title: row.path }, formatCwd(row.path))) : null,
          ),
          busy
            ? h('span', { className: 'skr-spin', style: { marginTop: '4px' }, 'aria-hidden': true })
            : h(Switch, {
                checked: row.enabled,
                disabled,
                label: toggleLabel,
                onChange: (next) => onToggle(row, next),
              }),
        ),
        expanded ? h(SkillDetail, { row, cwd, sessionId, t }) : null,
      )
    }

    function SkillsTab({ payload, cwd, sessionId, t, reload, setError }) {
      const [query, setQuery] = useState('')
      const [filter, setFilter] = useState('all')
      const [collapsed, setCollapsed] = useState({})
      const [expanded, setExpanded] = useState('')
      const [busy, setBusy] = useState({})
      const [notice, setNotice] = useState('')

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => setNotice(''), 4500)
        return () => clearTimeout(timer)
      }, [notice])

      const skills = payload && Array.isArray(payload.skills) ? payload.skills : []
      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase()
        return skills.filter((row) => {
          if (filter === 'on' && !row.enabled) return false
          if (filter === 'off' && row.enabled) return false
          if (needle === '') return true
          return String(row.name || '').toLowerCase().includes(needle)
            || String(row.description || '').toLowerCase().includes(needle)
            || String(row.whenToUse || '').toLowerCase().includes(needle)
            || String(row.source || '').toLowerCase().includes(needle)
        })
      }, [skills, query, filter])

      const groups = useMemo(() => {
        const map = new Map()
        for (const row of filtered) {
          const group = row.group || 'other'
          if (!map.has(group)) map.set(group, [])
          map.get(group).push(row)
        }
        return GROUP_ORDER.filter((group) => map.has(group)).map((group) => ({
          group,
          rows: map.get(group),
          total: skills.filter((row) => (row.group || 'other') === group).length,
          enabled: skills.filter((row) => (row.group || 'other') === group && row.enabled).length,
        }))
      }, [filtered, skills])

      if (payload && payload.available === false) {
        return h('div', { className: 'skr-empty' },
          h(EmptyIcon),
          h('span', null, payload.error || t('skill.unavailable')),
        )
      }

      const toggle = async (row, next) => {
        setBusy((prev) => Object.assign({}, prev, { [row.name]: true }))
        setError('')
        setNotice('')
        try {
          const result = await rpc('setSkillEnabled', { name: row.name, cwd, sessionId, enabled: next })
          await reload()
          if (result && result.verified === false) {
            setError(t('skill.verifyFailed'))
          } else {
            setNotice(next ? t('skill.enabled') : t('skill.disabled'))
          }
        } catch (error) {
          setError(error.message)
        } finally {
          setBusy((prev) => {
            const copy = Object.assign({}, prev)
            delete copy[row.name]
            return copy
          })
        }
      }

      return h('div', null,
        h('div', { className: 'skr-toolbar' },
          h('div', { className: 'skr-search' }, h(SearchIcon),
            h('input', {
              type: 'search',
              value: query,
              placeholder: t('skill.search'),
              'aria-label': t('skill.search'),
              onChange: (event) => setQuery(event.target.value),
            }),
          ),
          h('div', { className: 'skr-seg', role: 'group' },
            ['all', 'on', 'off'].map((key) => h('button', {
              type: 'button',
              key,
              'aria-pressed': filter === key ? 'true' : 'false',
              onClick: () => setFilter(key),
            }, key === 'all' ? t('skill.filter.all') : key === 'on' ? t('skill.filter.on') : t('skill.filter.off'))),
          ),
          h('span', { className: 'skr-hint' }, skills.length + ' ' + t('tab.skills')),
        ),
        payload && payload.complete === false
          ? h('div', { className: 'skr-banner info', role: 'status', 'aria-live': 'polite' }, h('span', null, t('skill.complete.false')))
          : null,
        payload && payload.scoped === false
          ? h('div', { className: 'skr-banner info', role: 'status', 'aria-live': 'polite' }, h('span', null, t('skill.noSessionScope')))
          : null,
        notice ? h('div', { className: 'skr-banner info', role: 'status', 'aria-live': 'polite' }, h('span', null, notice)) : null,
        groups.length === 0
          ? h('div', { className: 'skr-empty' }, h(EmptyIcon), h('span', null, t('skill.empty')))
          : groups.map(({ group, rows, total, enabled }) => {
              const isCollapsed = Boolean(collapsed[group])
              return h('div', { className: 'skr-group', key: group },
                h('button', {
                  type: 'button',
                  className: 'skr-grouphead',
                  'aria-expanded': isCollapsed ? 'false' : 'true',
                  onClick: () => setCollapsed((prev) => Object.assign({}, prev, { [group]: !prev[group] })),
                },
                  h(Chevron, { open: !isCollapsed }),
                  h('span', { className: 'skr-grouptitle' }, t(sourceLabelKey(group))),
                  h('span', { className: 'skr-groupcount' }, enabled + ' / ' + total + ' ' + t('skill.enabled')),
                ),
                isCollapsed ? null : h('div', { className: 'skr-groupbody' },
                  rows.map((row) => h(SkillRow, {
                    key: row.name,
                    row,
                    expanded: expanded === row.name,
                    busy: Boolean(busy[row.name]),
                    onExpand: (name) => setExpanded((prev) => (prev === name ? '' : name)),
                    onToggle: toggle,
                    cwd,
                    sessionId,
                    t,
                  })),
                ),
              )
            }),
        h('div', { className: 'skr-footnote' }, t('footnote')),
      )
    }

    function RuleEditor({ entry, draft, setDraft, onSave, onCancel, saving, t }) {
      const textareaRef = useRef(null)
      useEffect(() => {
        if (textareaRef.current) textareaRef.current.focus()
      }, [entry.path])

      const onKeyDown = (event) => {
        if (event.key !== 'Tab') return
        event.preventDefault()
        const element = event.target
        const start = element.selectionStart
        const end = element.selectionEnd
        const next = draft.slice(0, start) + '  ' + draft.slice(end)
        setDraft(next)
        requestAnimationFrame(() => {
          element.selectionStart = start + 2
          element.selectionEnd = start + 2
        })
      }

      return h('div', { className: 'skr-editor' },
        h('textarea', {
          ref: textareaRef,
          value: draft,
          spellCheck: false,
          'aria-label': t('action.edit') + ' ' + entry.path,
          placeholder: t('rules.emptyFile'),
          onChange: (event) => setDraft(event.target.value),
          onKeyDown,
        }),
        h('div', { className: 'skr-editor-actions' },
          h('span', { className: 'skr-hint' }, draft !== entry.content ? t('rules.unsaved') : t('rules.effectNote')),
          h('button', { type: 'button', className: 'skr-btn', onClick: onCancel, disabled: saving }, t('action.cancel')),
          h('button', { type: 'button', className: 'skr-btn primary', onClick: onSave, disabled: saving }, saving ? t('action.saving') : t('action.save')),
        ),
      )
    }

    function RulesTab({ rules, cwd, t, reload, setError }) {
      const [editing, setEditing] = useState('')
      const [draft, setDraft] = useState('')
      const [original, setOriginal] = useState('')
      const [saving, setSaving] = useState(false)
      const [notice, setNotice] = useState('')

      useEffect(() => {
        if (!notice) return undefined
        const timer = setTimeout(() => setNotice(''), 4500)
        return () => clearTimeout(timer)
      }, [notice])

      const hasWorkspace = Boolean(rules && rules.cwd !== null && rules.cwd !== undefined)
      const globalEntries = rules && Array.isArray(rules.global) ? rules.global : []
      const projectEntries = rules && Array.isArray(rules.project) ? rules.project : []
      const targets = rules && Array.isArray(rules.createTargets) ? rules.createTargets : []
      const allEntries = globalEntries.concat(projectEntries)
      const dirty = editing !== '' && draft !== original

      useEffect(() => {
        if (!dirty) return undefined
        const warn = (event) => { event.preventDefault(); event.returnValue = '' }
        window.addEventListener('beforeunload', warn)
        return () => window.removeEventListener('beforeunload', warn)
      }, [dirty])

      const discardChanges = () => !dirty || window.confirm(t('rules.discard'))

      const beginEdit = (entry) => {
        if (!entry.editable) return
        if (editing === entry.path) {
          if (!discardChanges()) return
          setEditing('')
          setDraft('')
          setOriginal('')
          return
        }
        if (!discardChanges()) return
        setEditing(entry.path)
        setDraft(entry.content)
        setOriginal(entry.content)
        setNotice('')
      }

      const cancelEdit = () => {
        if (!discardChanges()) return
        setEditing('')
        setDraft('')
        setOriginal('')
      }

      const save = async () => {
        setSaving(true)
        setError('')
        try {
          await rpc('saveRule', { cwd, path: editing, content: draft })
          await reload()
          setEditing('')
          setDraft('')
          setOriginal('')
          setNotice(t('rules.saved'))
        } catch (error) {
          setError(error.message)
        } finally {
          setSaving(false)
        }
      }

      const create = async (target) => {
        if (!discardChanges()) return
        setError('')
        try {
          await rpc('saveRule', { cwd, path: target.path, content: '' })
          await reload()
          setEditing(target.path)
          setDraft('')
          setOriginal('')
          setNotice(t('rules.created'))
        } catch (error) {
          setError(error.message)
        }
      }

      const ruleRow = (entry, index) => {
        const isEditing = editing === entry.path
        const label = entry.scope === 'global'
          ? (entry.label === 'Shared agents home' ? t('rules.sharedHome') : t('rules.globalHome'))
          : (entry.relative || entry.label)
        return h('div', { className: 'skr-rule', key: entry.path },
          h('button', {
            type: 'button',
            className: 'skr-rulehead',
            'aria-expanded': isEditing ? 'true' : 'false',
            onClick: () => beginEdit(entry),
          },
            h('span', { className: 'skr-order' }, index + 1),
            h('div', { className: 'skr-rulemeta' },
              h('span', { className: 'skr-rulelabel' }, label, entry.scope === 'global' ? h('span', { className: 'skr-badge', style: { marginLeft: '6px' } }, t('rules.global')) : null),
              h('span', { className: 'skr-rulepath', title: entry.path }, formatCwd(entry.path)),
            ),
            h('span', { className: 'skr-rulesize' }, formatBytes(entry.bytes)),
            isEditing && dirty ? h('span', { className: 'skr-badge warn' }, t('rules.unsaved')) : null,
            h('span', { className: 'skr-badge' }, entry.editable ? t('action.edit') : t('rules.tooLarge')),
          ),
          isEditing
            ? (entry.editable
                ? h(RuleEditor, { entry, draft, setDraft, onSave: save, onCancel: cancelEdit, saving, t })
                : h('div', { className: 'skr-editor' }, h('div', { className: 'skr-note warn' }, t('rules.tooLarge'))))
            : null,
        )
      }

      const createButtons = (scopeFilter) => {
        const visible = targets.filter((target) => {
          if (target.exists) return false
          if (scopeFilter === 'global') return target.scope === 'global'
          return target.scope !== 'global'
        })
        return visible.map((target) => h('button', {
          type: 'button',
          key: target.path,
          className: 'skr-create',
          title: target.path,
          onClick: () => create(target),
        }, t('action.create') + ' ' + (target.scope === 'global'
          ? 'AGENTS.md (~/.dsh)'
          : target.scope === 'project-root' ? t('rules.createAtRoot') : t('rules.createAtCwd'))))
      }

      return h('div', null,
        h('div', { className: 'skr-rules-intro' },
          h('div', null, h('b', null, t('rules.title')), ' — ', t('rules.intro')),
          h('div', null, t('rules.projectRoot') + '：' + (hasWorkspace && rules.projectRoot ? formatCwd(rules.projectRoot) : '—')),
          h('div', null, t('rules.cwd') + '：' + (hasWorkspace ? formatCwd(rules.cwd) : '—')),
        ),
        notice ? h('div', { className: 'skr-banner info', role: 'status', 'aria-live': 'polite' }, h('span', null, notice)) : null,
        h('div', { className: 'skr-sectionhead' },
          h('span', { className: 'skr-sectiontitle' }, t('rules.global')),
          h('span', { className: 'skr-sectionmeta' }, globalEntries.length + ''),
          h('span', { style: { flex: 1 } }),
          ...createButtons('global'),
        ),
        globalEntries.length === 0
          ? h('div', { className: 'skr-empty' }, h(EmptyIcon), h('span', null, t('rules.emptyGlobal')))
          : globalEntries.map((entry, index) => ruleRow(entry, index)),
        h('div', { className: 'skr-sectionhead' },
          h('span', { className: 'skr-sectiontitle' }, t('rules.project')),
          h('span', { className: 'skr-sectionmeta' }, hasWorkspace ? projectEntries.length + '' : '—'),
          h('span', { style: { flex: 1 } }),
          ...createButtons('project'),
        ),
        !hasWorkspace
          ? h('div', { className: 'skr-empty' }, h(EmptyIcon), h('span', null, t('rules.noWorkspaceProject')))
          : projectEntries.length === 0
            ? h('div', { className: 'skr-empty' }, h(EmptyIcon), h('span', null, t('rules.emptyProject')))
            : projectEntries.map((entry, index) => ruleRow(entry, globalEntries.length + index)),
        h('div', { className: 'skr-footnote' }, t('rules.effectNote')),
        allEntries.length === 0 ? h('div', { className: 'skr-hint', style: { marginTop: '4px' } }, t('rules.order') + '：—') : null,
      )
    }

    function Panel({ ctx, t }) {
      const sessions = ctx.get('sessions')
      const workspaces = ctx.get('workspaces')
      const uiSession = ctx.get('uiSession')
      const sessionSnapshot = useStore(sessions && sessions.list)
      const workspaceSnapshot = useStore(workspaces && workspaces.list)
      const binding = useStore(uiSession && uiSession.adapter ? uiSession.adapter.current : undefined)
      const currentId = binding && binding.key ? binding.key : undefined
      // `uiSession` normally names the visible session. While a global panel is
      // open it can briefly be absent, so fall back to the newest ordinary
      // session: the preset-scoped skill provider is what lists user skills.
      const recentId = useMemo(() => {
        const ids = sessionSnapshot && Array.isArray(sessionSnapshot.ids) ? sessionSnapshot.ids : []
        const byId = sessionSnapshot && sessionSnapshot.byId ? sessionSnapshot.byId : {}
        let best
        let bestAt = -1
        for (const id of ids) {
          const row = byId[id]
          if (!row || row.origin === 'subagent') continue
          const at = typeof row.updatedAt === 'number' ? row.updatedAt : 0
          if (at > bestAt) { best = id; bestAt = at }
        }
        return best
      }, [sessionSnapshot])
      const activeId = currentId || recentId
      const activeSession = activeId && sessionSnapshot.byId ? sessionSnapshot.byId[activeId] : undefined
      const fallbackPath = workspaceSnapshot && Array.isArray(workspaceSnapshot.items)
        ? (workspaceSnapshot.items[0] && workspaceSnapshot.items[0].path)
        : undefined
      const cwd = (activeSession && activeSession.cwd) || fallbackPath

      const [tab, setTab] = useState('skills')
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const requestSeq = useRef(0)
      const mounted = useRef(true)

      useEffect(() => () => { mounted.current = false }, [])

      const reload = useCallback(async () => {
        const seq = ++requestSeq.current
        setLoading(true)
        try {
          const result = await rpc('overview', { cwd, sessionId: activeId })
          if (seq === requestSeq.current && mounted.current) {
            setData(result)
            setError('')
          }
          return result
        } catch (error) {
          if (seq === requestSeq.current && mounted.current) setError(error.message)
          throw error
        } finally {
          if (seq === requestSeq.current && mounted.current) setLoading(false)
        }
      }, [cwd, activeId])

      useEffect(() => {
        mounted.current = true
        reload().catch(() => {})
        return () => { requestSeq.current += 1 }
      }, [reload])

      const skillsPayload = data && data.skills
      const rulesPayload = data && data.rules
      const skillCount = skillsPayload && Array.isArray(skillsPayload.skills) ? skillsPayload.skills.length : 0
      const ruleCount = rulesPayload
        ? (Array.isArray(rulesPayload.global) ? rulesPayload.global.length : 0)
          + (Array.isArray(rulesPayload.project) ? rulesPayload.project.length : 0)
        : 0

      return h('div', { className: 'skr-root' },
        h('style', null, CSS),
        h('div', { className: 'skr-scroll' },
          h('div', { className: 'skr-shell' },
            h('header', { className: 'skr-header' },
              h('div', { className: 'skr-titlewrap' },
                h('div', { className: 'skr-titleline' },
                  h(PanelIcon, { size: 20 }),
                  h('h1', { className: 'skr-title' }, t('panel')),
                ),
                h('div', { className: 'skr-cwd' },
                  h('span', null, '⌂'),
                  h('code', { title: cwd || '' }, formatCwd(cwd) || t('common.noWorkspace')),
                ),
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '4px' } },
                h('button', {
                  type: 'button',
                  className: 'skr-iconbtn',
                  title: t('action.refresh'),
                  'aria-label': t('action.refresh'),
                  disabled: loading,
                  onClick: () => { reload().catch(() => {}) },
                }, loading ? h('span', { className: 'skr-spin' }) : h(RefreshIcon)),
              ),
            ),
            h('div', {
              className: 'skr-tabs',
              role: 'tablist',
              onKeyDown: (event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                event.preventDefault()
                setTab((previous) => (previous === 'skills' ? 'rules' : 'skills'))
              },
            },
              h('button', {
                type: 'button',
                role: 'tab',
                className: 'skr-tab',
                'aria-selected': tab === 'skills' ? 'true' : 'false',
                onClick: () => setTab('skills'),
              }, t('tab.skills'), h('span', { className: 'skr-tabcount' }, skillCount)),
              h('button', {
                type: 'button',
                role: 'tab',
                className: 'skr-tab',
                'aria-selected': tab === 'rules' ? 'true' : 'false',
                onClick: () => setTab('rules'),
              }, t('tab.rules'), h('span', { className: 'skr-tabcount' }, ruleCount)),
            ),
            error ? h('div', { className: 'skr-banner', role: 'alert' },
              h('span', null, error),
              h('button', { type: 'button', 'aria-label': t('action.close'), onClick: () => setError('') }, '×'),
            ) : null,
            data === null
              ? (error
                  ? h('div', { className: 'skr-empty' },
                      h(EmptyIcon),
                      h('span', null, t('common.error')),
                      h('button', { type: 'button', className: 'skr-btn', onClick: () => { reload().catch(() => {}) } }, t('action.retry')),
                    )
                  : h('div', { className: 'skr-loading' }, h('span', { className: 'skr-spin' }), t('common.loading')))
              : h('div', null,
                  h('div', { style: { display: tab === 'skills' ? undefined : 'none' } },
                    h(SkillsTab, { payload: skillsPayload, cwd, sessionId: activeId, t, reload, setError }),
                  ),
                  h('div', { style: { display: tab === 'rules' ? undefined : 'none' } },
                    h(RulesTab, { rules: rulesPayload, cwd, t, reload, setError }),
                  ),
                ),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'layout', 'sessions', 'workspaces', 'uiSession'],
      apply(ctx) {
        if (typeof ctx.layout?.selectPanel !== 'function') return
        ctx.effect(() => ctx.locale.register(NS, DICT), 'skill-rules: dictionaries')
        const t = ctx.locale.bind(NS)

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 7,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
        }, () => h(Panel, { ctx, t })))
      },
    }
  },
})
