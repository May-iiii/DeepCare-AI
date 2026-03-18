package com.example.deepai;

import com.example.deepai.ai_Dk.AI_DK;
import com.example.deepai.ai_Dk.AI_Tr;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DeepAiApplication {

    //后端项目启动入口
    public static void main(String[] args) {

        SpringApplication.run(DeepAiApplication.class, args);
        System.out.println("智能医疗项目启动");
        //项目启动之后，调用训练函数
        // 验证AI设置
        new Thread(() -> {
            try {
                Thread.sleep(3000);
                AI_DK.validateAISettings();
                System.out.println("AI设置验证完成");
            } catch (Exception e) {
                System.out.println("验证错误: " + e.getMessage());
            }
        }).start();

    }

}
