package models

import "strconv"

const (
	SystemDomainSetting      = "system_domain"
	CrossAirportDedupSetting = "cross_airport_dedup_enabled"
)

type GlobalNodeProcessing struct {
	NodeNameWhitelist  string `json:"nodeNameWhitelist"`
	NodeNameBlacklist  string `json:"nodeNameBlacklist"`
	ProtocolWhitelist  string `json:"protocolWhitelist"`
	ProtocolBlacklist  string `json:"protocolBlacklist"`
	NodeNamePreprocess string `json:"nodeNamePreprocess"`
}

func GetGlobalNodeProcessing() (GlobalNodeProcessing, error) {
	values, err := GetSettings([]string{
		"global_node_name_whitelist", "global_node_name_blacklist", "global_protocol_whitelist",
		"global_protocol_blacklist", "global_node_name_preprocess",
	})
	return GlobalNodeProcessing{
		NodeNameWhitelist: values["global_node_name_whitelist"], NodeNameBlacklist: values["global_node_name_blacklist"],
		ProtocolWhitelist: values["global_protocol_whitelist"], ProtocolBlacklist: values["global_protocol_blacklist"],
		NodeNamePreprocess: values["global_node_name_preprocess"],
	}, err
}

func (settings GlobalNodeProcessing) Save() error {
	return SetSettings([]SystemSetting{
		{Key: "global_node_name_whitelist", Value: settings.NodeNameWhitelist},
		{Key: "global_node_name_blacklist", Value: settings.NodeNameBlacklist},
		{Key: "global_protocol_whitelist", Value: settings.ProtocolWhitelist},
		{Key: "global_protocol_blacklist", Value: settings.ProtocolBlacklist},
		{Key: "global_node_name_preprocess", Value: settings.NodeNamePreprocess},
	})
}

func SetCrossAirportDedup(enabled bool) error {
	return SetSetting(CrossAirportDedupSetting, strconv.FormatBool(enabled))
}

// GlobalNodeNaming 全局节点命名规则配置。
// 订阅自己有 NodeNameRule 时优先使用订阅级规则；否则回退到这里的全局规则。
type GlobalNodeNaming struct {
	Enabled            bool   `json:"enabled"`
	NodeNameRule       string `json:"nodeNameRule"`
	NodeNamePreprocess string `json:"nodeNamePreprocess"`
}

const (
	globalNodeNamingEnabledSetting    = "global_node_naming_enabled"
	globalNodeNamingRuleSetting       = "global_node_naming_rule"
	globalNodeNamingPreprocessSetting = "global_node_naming_preprocess"
)

func GetGlobalNodeNaming() (GlobalNodeNaming, error) {
	values, err := GetSettings([]string{
		globalNodeNamingEnabledSetting, globalNodeNamingRuleSetting, globalNodeNamingPreprocessSetting,
	})
	return GlobalNodeNaming{
		Enabled:            values[globalNodeNamingEnabledSetting] == "true",
		NodeNameRule:       values[globalNodeNamingRuleSetting],
		NodeNamePreprocess: values[globalNodeNamingPreprocessSetting],
	}, err
}

func (settings GlobalNodeNaming) Save() error {
	enabled := "false"
	if settings.Enabled {
		enabled = "true"
	}
	return SetSettings([]SystemSetting{
		{Key: globalNodeNamingEnabledSetting, Value: enabled},
		{Key: globalNodeNamingRuleSetting, Value: settings.NodeNameRule},
		{Key: globalNodeNamingPreprocessSetting, Value: settings.NodeNamePreprocess},
	})
}

// EffectiveNodeNaming 返回订阅最终生效的节点命名规则：
// 订阅自己的 NodeNameRule / NodeNamePreprocess 优先；订阅未配置时回退到已启用的全局规则。
func EffectiveNodeNaming(sub *Subcription) (nodeNameRule string, nodeNamePreprocess string) {
	if sub == nil {
		return "", ""
	}
	if sub.NodeNameRule != "" || sub.NodeNamePreprocess != "" {
		return sub.NodeNameRule, sub.NodeNamePreprocess
	}
	global, err := GetGlobalNodeNaming()
	if err != nil || !global.Enabled {
		return "", ""
	}
	return global.NodeNameRule, global.NodeNamePreprocess
}
