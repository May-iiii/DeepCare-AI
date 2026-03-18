package com.example.deepai.controller;

import com.example.deepai.db.ConsultationService;
import com.example.deepai.db.bean.Consultation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/consultation")
@CrossOrigin(origins = "*") // 允许跨域请求
public class ConsultationCon {

    @Autowired
    private ConsultationService consultationService;

    // 获取所有问诊记录
    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getAllConsultations() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Consultation> consultations = consultationService.getAllConsultations();

            // 调试：打印数据检查完整性
            System.out.println("获取到的问诊记录数量: " + consultations.size());
            for (Consultation consult : consultations) {
                System.out.println("记录详情: " + consult.toString());
            }

            response.put("success", true);
            response.put("data", consultations);
            response.put("message", "获取问诊记录成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("获取问诊记录失败: " + e.getMessage());
            response.put("success", false);
            response.put("message", "获取问诊记录失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    //http://localhost:8080/api/consultation/search?name={{$random.alphanumeric(8)}}
    // 根据姓名搜索问诊记录
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchConsultations(
            @RequestParam("name") String name) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Consultation> consultations = consultationService.searchConsultationsByName(name);
            response.put("success", true);
            response.put("data", consultations);
            response.put("message", "搜索完成");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "搜索失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    //http://localhost:8080/api/consultation/all
    // 显示全部记录（与list相同）
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> showAllConsultations() {
        return getAllConsultations();
    }


    //http://localhost:8080/api/consultation/add
    /**
     * 添加问诊记录
     */
    @PostMapping("/add")
    public Map<String, Object> addConsultation(@RequestBody Consultation consultation, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();

        try {
            // 设置创建时间为当前时间
            if (consultation.getCreation_time() == null) {
                consultation.setCreation_time(LocalDateTime.now());
            }

            // 打印接收到的数据，用于调试
            System.out.println("接收到问诊数据: " + consultation.toString());
            System.out.println("请求内容类型: " + request.getContentType());

            // 增强数据验证
            if (consultation.getName() == null || consultation.getName().trim().isEmpty()) {
                result.put("success", false);
                result.put("message", "患者姓名不能为空");
                return result;
            }

            if (consultation.getSymptom_description() == null || consultation.getSymptom_description().trim().isEmpty()) {
                result.put("success", false);
                result.put("message", "症状描述不能为空");
                return result;
            }

            // 设置默认值
            if (consultation.getStatus() == null) {
                consultation.setStatus("待处理");
            }

            // 调用服务层
            boolean addResult = consultationService.addConsultation(consultation);

            if (addResult) {
                result.put("success", true);
                result.put("message", "问诊记录添加成功");
            } else {
                result.put("success", false);
                result.put("message", "添加问诊记录失败");
            }

        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "服务器错误: " + e.getMessage());
            result.put("errorDetails", e.toString());
        }

        return result;
    }


    //DELETE http://localhost:8080/api/consultation/delete/{{id}}
    //删除问诊记录
    @DeleteMapping("/delete/{id}")
    public Map<String, Object> deleteConsultation(@PathVariable Integer id) {
        Map<String, Object> result = new HashMap<>();

        try {
            boolean deleteResult = consultationService.deleteConsultation(id);

            if (deleteResult) {
                result.put("success", true);
                result.put("message", "删除成功");
            } else {
                result.put("success", false);
                result.put("message", "删除失败，记录不存在");
            }

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "删除失败: " + e.getMessage());
        }

        return result;
    }

    //编辑问诊记录
    @GetMapping("/detail/{id}")
    public Map<String, Object> getConsultationDetail(@PathVariable Integer id) {
        Map<String, Object> result = new HashMap<>();

        try {
            Consultation consultation = consultationService.getConsultationById(id);

            if (consultation != null) {
                result.put("success", true);
                result.put("data", consultation);
            } else {
                result.put("success", false);
                result.put("message", "记录不存在");
            }

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }

        return result;
    }

    @PutMapping("/update")
    public Map<String, Object> updateConsultation(@RequestBody Consultation consultation) {
        Map<String, Object> result = new HashMap<>();

        try {
            // 数据验证
            if (consultation.getConsultation_id() == null) {
                result.put("success", false);
                result.put("message", "记录ID不能为空");
                return result;
            }

            boolean updateResult = consultationService.updateConsultation(consultation);

            if (updateResult) {
                result.put("success", true);
                result.put("message", "更新成功");
            } else {
                result.put("success", false);
                result.put("message", "更新失败，记录不存在");
            }

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }

        return result;
    }





}
