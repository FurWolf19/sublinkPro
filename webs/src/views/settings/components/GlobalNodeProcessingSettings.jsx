import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// material-ui
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';

// icons
import SaveIcon from '@mui/icons-material/Save';
import TuneIcon from '@mui/icons-material/Tune';

// project imports
import { getProtocolUIMeta } from 'api/nodes';
import { getGlobalNodeProcessingConfig, updateGlobalNodeProcessingConfig, getGlobalNodeNamingConfig, updateGlobalNodeNamingConfig } from 'api/settings';
import NodeNameFilter from 'components/NodeNameFilter';
import NodeNamePreprocessor from 'components/NodeNamePreprocessor';
import NodeProtocolFilter from 'components/NodeProtocolFilter';
import { getRegisteredProtocolNames } from 'utils/protocolPresentation';

// ==============================|| 全局节点处理设置 ||============================== //

export default function GlobalNodeProcessingSettings({ showMessage }) {
  const { t } = useTranslation();
  const [config, setConfig] = useState({
    nodeNameWhitelist: '',
    nodeNameBlacklist: '',
    protocolWhitelist: '',
    protocolBlacklist: '',
    nodeNamePreprocess: ''
  });
  const [naming, setNaming] = useState({
    enabled: false,
    nodeNameRule: '',
    nodeNamePreprocess: ''
  });
  const [savingNaming, setSavingNaming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [protocolOptions, setProtocolOptions] = useState([
    'ss',
    'ssr',
    'vmess',
    'vless',
    'trojan',
    'hysteria',
    'hysteria2',
    'tuic',
    'wireguard'
  ]);

  useEffect(() => {
    fetchConfig();
    fetchNaming();
    getProtocolUIMeta()
      .then(({ data }) => {
        const registered = getRegisteredProtocolNames(data);
        if (registered.length) setProtocolOptions(registered);
      })
      .catch((error) => console.error('获取协议列表失败:', error));
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await getGlobalNodeProcessingConfig();
      console.log('获取全局节点处理配置:', res);
      if (res.data) {
        setConfig({
          nodeNameWhitelist: res.data.nodeNameWhitelist || '',
          nodeNameBlacklist: res.data.nodeNameBlacklist || '',
          protocolWhitelist: res.data.protocolWhitelist || '',
          protocolBlacklist: res.data.protocolBlacklist || '',
          nodeNamePreprocess: res.data.nodeNamePreprocess || ''
        });
      }
    } catch (error) {
      console.error('获取全局节点处理配置失败:', error);
    }
  };

  const fetchNaming = async () => {
    try {
      const res = await getGlobalNodeNamingConfig();
      if (res.data) {
        setNaming({
          enabled: Boolean(res.data.enabled),
          nodeNameRule: res.data.nodeNameRule || '',
          nodeNamePreprocess: res.data.nodeNamePreprocess || ''
        });
      }
    } catch (error) {
      console.error('获取全局节点命名配置失败:', error);
    }
  };

  const handleSaveNaming = async () => {
    setSavingNaming(true);
    try {
      await updateGlobalNodeNamingConfig(naming);
      showMessage(t('globalNodeNaming.messages.saveSuccess'));
      await fetchNaming();
    } catch (error) {
      console.error('保存全局节点命名配置失败:', error);
      showMessage(error.message || t('globalNodeNaming.messages.saveFailed'), 'error');
    } finally {
      setSavingNaming(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      console.log('保存全局节点处理配置:', config);
      await updateGlobalNodeProcessingConfig(config);
      showMessage(t('globalNodeProcessing.messages.saveSuccess'));
      // 保存成功后重新获取配置，确认持久化
      await fetchConfig();
    } catch (error) {
      console.error('保存失败:', error);
      showMessage(error.message || t('globalNodeProcessing.messages.saveFailed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <Card variant="outlined">
      <CardHeader
        avatar={<TuneIcon color="primary" />}
        title={t('globalNodeProcessing.title')}
        subheader={t('globalNodeProcessing.subheader')}
      />
      <CardContent>
        <Stack spacing={3}>
          {/* 提示信息 */}
          <Alert severity="info">
            <Typography variant="body2" dangerouslySetInnerHTML={{ __html: t('globalNodeProcessing.info') }} />
          </Alert>

          {/* 节点名称过滤 */}
          <Box>
            <NodeNameFilter
              whitelistValue={config.nodeNameWhitelist}
              blacklistValue={config.nodeNameBlacklist}
              onWhitelistChange={(val) => setConfig({ ...config, nodeNameWhitelist: val })}
              onBlacklistChange={(val) => setConfig({ ...config, nodeNameBlacklist: val })}
            />
          </Box>

          {/* 协议过滤 */}
          <Box>
            <NodeProtocolFilter
              protocolOptions={protocolOptions}
              whitelistValue={config.protocolWhitelist}
              blacklistValue={config.protocolBlacklist}
              onWhitelistChange={(val) => setConfig({ ...config, protocolWhitelist: val })}
              onBlacklistChange={(val) => setConfig({ ...config, protocolBlacklist: val })}
            />
          </Box>

          {/* 节点名称预处理 */}
          <Box>
            <NodeNamePreprocessor value={config.nodeNamePreprocess} onChange={(val) => setConfig({ ...config, nodeNamePreprocess: val })} />
          </Box>

          {/* 保存按钮 */}
          <Stack direction="row" justifyContent="flex-end">
            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
              {saving ? t('common.saving') : t('common.save')}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
    <Card variant="outlined" sx={{ mt: 3 }}>
      <CardHeader
        avatar={<TuneIcon color="primary" />}
        title={t('globalNodeNaming.title')}
        subheader={t('globalNodeNaming.subheader')}
      />
      <CardContent>
        <Stack spacing={3}>
          <Alert severity="info">
            <Typography variant="body2">{t('globalNodeNaming.info')}</Typography>
          </Alert>
          <FormControlLabel
            control={<Switch checked={naming.enabled} onChange={(e) => setNaming({ ...naming, enabled: e.target.checked })} />}
            label={t('globalNodeNaming.enabled')}
          />
          <TextField
            fullWidth
            label={t('globalNodeNaming.ruleLabel')}
            value={naming.nodeNameRule}
            onChange={(e) => setNaming({ ...naming, nodeNameRule: e.target.value })}
            placeholder={t('globalNodeNaming.rulePlaceholder')}
            helperText={t('globalNodeNaming.ruleHelper')}
            disabled={!naming.enabled}
          />
          <Box>
            <NodeNamePreprocessor
              value={naming.nodeNamePreprocess}
              onChange={(val) => setNaming({ ...naming, nodeNamePreprocess: val })}
            />
          </Box>
          <Stack direction="row" justifyContent="flex-end">
            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveNaming} disabled={savingNaming}>
              {savingNaming ? t('common.saving') : t('common.save')}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
    </>
  );
}
