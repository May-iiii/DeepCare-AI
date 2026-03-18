package com.example.deepai.controller;

import com.example.deepai.db.HealthService;
import com.example.deepai.db.bean.Health;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/health")
@CrossOrigin(origins = "*")
public class HealthCon {

    @Autowired
    private HealthService healthService;

    /**
     * 获取所有健康档案
     */
    @GetMapping("/list")
    public Map<String, Object> getAllHealths() {
        return healthService.getAllHealths();
    }

    /**
     * 搜索健康档案
     */
    @GetMapping("/search")
    public Map<String, Object> searchHealths(@RequestParam String keyword) {
        return healthService.searchHealths(keyword);
    }

    /**
     * 获取健康档案详情
     */
    @GetMapping("/detail/{recordId}")
    public Map<String, Object> getHealthDetail(@PathVariable int recordId) {
        return healthService.getHealthById(recordId);
    }

    /**
     * 添加健康档案
     */
    @PostMapping("/add")
    public Map<String, Object> addHealth(@RequestBody Health health) {
        return healthService.addHealth(health);
    }

    /**
     * 更新健康档案
     */
    @PutMapping("/update")
    public Map<String, Object> updateHealth(@RequestBody Health health) {
        return healthService.updateHealth(health);
    }

    /**
     * 删除健康档案
     */
    @DeleteMapping("/delete/{recordId}")
    public Map<String, Object> deleteHealth(@PathVariable int recordId) {
        return healthService.deleteHealth(recordId);
    }

    /**
     * 分页查询
     */
    @GetMapping("/list-page")
    public Map<String, Object> getHealthsByPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return healthService.getHealthsByPage(page, size);
    }
}
