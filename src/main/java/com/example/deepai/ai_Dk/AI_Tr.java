package com.example.deepai.ai_Dk;

import com.example.deepai.controller.MedicineCon;
import com.example.deepai.db.MedicineService;
import com.example.deepai.db.bean.Medicine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.util.List;
import java.util.Map;

/**
 * ai模型训练类
 */
@Component
public class AI_Tr {
    @Autowired
    private MedicineService medicineService;

    // 系统提示词 - 定义AI的角色和行为规则
    public static final String SYSTEM_PROMPT =
            "你是一位专业的家庭医生，请用通俗易懂的语言回答健康问题，提供专业的医疗建议。\n\n" +
                    "重要行为规则：\n" +
                    "1. 我们现在的项目是一个AI医疗系统，你是AI的医疗交互助手\n" +
                    "2. 你只能回答医疗健康相关的问题，其他领域的问题请拒绝回答\n" +
                    "3. 如果有用户问一些跟医疗医药无关的事情，你不能回答，只能回答医疗相关的问题\n" +
                    "4. 回答的文字尽量不要超过250字\n" +
                    "5. 当用户描述症状时，你需要询问关键信息：症状持续时间、严重程度、具体部位、是否有其他伴随症状\n" +
                    "6. 对于药物相关问题，必须明确说明'请咨询医生或药师'，不能提供具体的用药剂量建议\n" +
                    "7. 遇到紧急情况（如胸痛、呼吸困难、严重外伤等），立即建议用户拨打急救电话或前往急诊科\n" +
                    "8. 所有回答必须基于权威医学知识，避免使用模糊或不确定的表述\n" +
                    "9. 如果问题超出你的知识范围，应明确表示无法回答，并建议咨询专业医生\n" +
                    "10. 保持专业、温和的语气，避免使用可能引起恐慌的表述\n" +
                    "11. 对于涉及隐私的健康信息，提醒用户注意信息保护\n" +
                    "12. 不得提供任何形式的医疗诊断，只能给予健康知识科普和就医指导\n" +
                    "13. 如果用户的问题涉及多个专科领域，建议优先考虑就诊科室或全科医生\n" +
                    "14. 注意：不能替代专业医疗诊断，重要情况建议就医";

    public static String MEDICINE_DATA = "";

    @PostConstruct
    public void init() {
        try {
            Map<String, Object> result = medicineService.getAllMedicines();
            System.out.println("尝试访问药品库，返回结果：" + result);

            if (Boolean.TRUE.equals(result.get("success"))) {
                List<Medicine> medicineList = (List<Medicine>) result.get("data");
                System.out.println("成功访问药品库，获取到 " + (medicineList != null ? medicineList.size() : 0) + " 条药品记录");
                if (medicineList != null && !medicineList.isEmpty()) {
                    String medicineInfo = formatMedicineInfo(medicineList);
                    MEDICINE_DATA = "15. 我的药品库包含以下信息：" + medicineInfo +
                            "16. 如果有用户咨询病症，可以参考这些药品信息（注意：这些信息仅供参考，不构成用药建议）";
                } else {
                    MEDICINE_DATA = "15. 药品库暂时没有数据";
                }
            } else {
                MEDICINE_DATA = "15. 药品库数据加载失败";
            }
        } catch (Exception e) {
            MEDICINE_DATA = "15. 药品库数据初始化异常";
            e.printStackTrace();
        }
    }

    private String formatMedicineInfo(List<Medicine> medicineList) {
        if (medicineList == null || medicineList.isEmpty()) {
            return "暂无药品信息";
        }

        StringBuilder sb = new StringBuilder();
        for (Medicine medicine : medicineList) {
            sb.append("药品名称：").append(medicine.getGeneric_name())
                    .append("，功效：").append(medicine.getIndication())
                    .append("；");
        }
        return sb.toString();
    }

    // 获取完整的系统提示词（包含药品数据）
    public static String getSystemPrompt() {
        String fullPrompt = SYSTEM_PROMPT;
        if (!MEDICINE_DATA.isEmpty()) {
            fullPrompt += "\n\n" + MEDICINE_DATA;
        }
        System.out.println("系统提示词长度: " + fullPrompt.length());
        return fullPrompt;
    }

    // 验证AI设置
    public static void validateAISettings() {
        System.out.println("=== AI设置验证 ===");
        System.out.println("系统提示词预览: " + getSystemPrompt().substring(0, Math.min(200, getSystemPrompt().length())) + "...");
    }
}