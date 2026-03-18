package com.example.deepai.controller;

import com.example.deepai.db.PrescriptionService;
import com.example.deepai.db.bean.Prescription;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prescription")
@CrossOrigin(origins = "*")
public class PrescriptionCon {

    @Autowired
    private PrescriptionService prescriptionService;

    /**
     * 获取所有处方记录
     */
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllPrescriptions() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Prescription> prescriptions = prescriptionService.getAllPrescriptions();

            response.put("success", true);
            response.put("data", prescriptions);
            response.put("message", "获取处方记录成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "获取处方记录失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 分页查询处方记录
     */
    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getPrescriptionsByPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> result = prescriptionService.getPrescriptionsByPage(page, size);
            response.put("success", true);
            response.put("data", result);
            response.put("message", "获取处方记录成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "获取处方记录失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 根据ID查询处方详情
     */
    @GetMapping("/detail/{prescriptionId}")
    public ResponseEntity<Map<String, Object>> getPrescriptionById(@PathVariable Integer prescriptionId) {
        Map<String, Object> response = new HashMap<>();
        try {
            Prescription prescription = prescriptionService.getPrescriptionById(prescriptionId);
            if (prescription != null) {
                response.put("success", true);
                response.put("data", prescription);
                response.put("message", "获取处方详情成功");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "处方记录不存在");
                return ResponseEntity.status(404).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "获取处方详情失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 搜索处方记录
     */
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchPrescriptions(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> result = prescriptionService.searchPrescriptions(keyword, page, size);
            response.put("success", true);
            response.put("data", result);
            response.put("message", "搜索完成");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "搜索失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 添加处方记录
     */
    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addPrescription(@RequestBody Prescription prescription) {
        Map<String, Object> response = new HashMap<>();
        try {
            // 数据验证
            if (prescription.getConsultationId() == null) {
                response.put("success", false);
                response.put("message", "问诊ID不能为空");
                return ResponseEntity.badRequest().body(response);
            }
            if (prescription.getName() == null || prescription.getName().trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "患者姓名不能为空");
                return ResponseEntity.badRequest().body(response);
            }
            if (prescription.getMedicineId() == null) {
                response.put("success", false);
                response.put("message", "药品ID不能为空");
                return ResponseEntity.badRequest().body(response);
            }
            if (prescription.getDosage() == null || prescription.getDosage().trim().isEmpty()) {
                response.put("success", false);
                response.put("message", "用法用量不能为空");
                return ResponseEntity.badRequest().body(response);
            }
            if (prescription.getDaySupply() == null) {
                response.put("success", false);
                response.put("message", "用药天数不能为空");
                return ResponseEntity.badRequest().body(response);
            }

            // 设置创建时间
            prescription.setCreationTime(LocalDateTime.now().toString());

            boolean result = prescriptionService.addPrescription(prescription);
            if (result) {
                response.put("success", true);
                response.put("message", "处方开具成功");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "处方开具失败");
                return ResponseEntity.status(500).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "处方开具失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 更新处方记录
     */
    @PutMapping("/update")
    public ResponseEntity<Map<String, Object>> updatePrescription(@RequestBody Prescription prescription) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (prescription.getPrescriptionId() == null) {
                response.put("success", false);
                response.put("message", "处方ID不能为空");
                return ResponseEntity.badRequest().body(response);
            }

            boolean result = prescriptionService.updatePrescription(prescription);
            if (result) {
                response.put("success", true);
                response.put("message", "处方更新成功");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "处方更新失败，记录不存在");
                return ResponseEntity.status(404).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "处方更新失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 删除处方记录
     */
    @DeleteMapping("/delete/{prescriptionId}")
    public ResponseEntity<Map<String, Object>> deletePrescription(@PathVariable Integer prescriptionId) {
        Map<String, Object> response = new HashMap<>();
        try {
            boolean result = prescriptionService.deletePrescription(prescriptionId);
            if (result) {
                response.put("success", true);
                response.put("message", "处方删除成功");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "处方删除失败，记录不存在");
                return ResponseEntity.status(404).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "处方删除失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 根据问诊ID查询处方
     */
    @GetMapping("/by-consultation/{consultationId}")
    public ResponseEntity<Map<String, Object>> getPrescriptionsByConsultationId(@PathVariable Integer consultationId) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Prescription> prescriptions = prescriptionService.getPrescriptionsByConsultationId(consultationId);
            response.put("success", true);
            response.put("data", prescriptions);
            response.put("message", "获取处方记录成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "获取处方记录失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
}