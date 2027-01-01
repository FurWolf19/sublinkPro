package scheduler

import (
	"sublink/models"
	"sublink/utils"
)

// StartShareExpiryTask 启动分享过期自动禁用任务
// 每分钟扫描一次，将已到期的已启用分享的启用开关置为 false。
func (sm *SchedulerManager) StartShareExpiryTask() error {
	sm.mutex.Lock()
	defer sm.mutex.Unlock()

	const shareExpiryCron = "* * * * *" // 每分钟执行一次

	if entryID, exists := sm.jobs[JobIDShareExpiry]; exists {
		sm.cron.Remove(entryID)
		delete(sm.jobs, JobIDShareExpiry)
	}

	entryID, err := sm.cron.AddFunc(shareExpiryCron, func() {
		ExecuteShareExpiryTask()
	})
	if err != nil {
		utils.Error("添加分享过期自动禁用任务失败 - Cron: %s, Error: %v", shareExpiryCron, err)
		return err
	}
	sm.jobs[JobIDShareExpiry] = entryID
	utils.Info("成功添加分享过期自动禁用任务 - Cron: %s", shareExpiryCron)
	return nil
}

// ExecuteShareExpiryTask 执行分享过期自动禁用任务
func ExecuteShareExpiryTask() {
	disabled, err := models.DisableExpiredShares()
	if err != nil {
		utils.Error("分享过期自动禁用任务执行失败: %v", err)
		return
	}
	if disabled > 0 {
		utils.Info("分享过期自动禁用任务完成，自动禁用 %d 个分享", disabled)
	}
}
