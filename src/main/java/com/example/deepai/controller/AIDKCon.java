package com.example.deepai.controller;

import com.example.deepai.ai_Dk.AI_DK;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;

@RestController
public class AIDKCon {

    @GetMapping("/getAiMsg/{msg}")
    public String getAiMsg(@PathVariable String msg){
        String ai_msg = AI_DK.toDK(msg);
        return ai_msg;
    }

    // 修复流式传输接口
    @GetMapping("/getAiMsgStream/{msg}")
    public SseEmitter getAiMsgStream(@PathVariable String msg) {
        SseEmitter emitter = new SseEmitter(120000L); // 延长超时时间到120秒

        try {
            // 立即发送连接确认
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data("连接已建立"));

            // 使用线程池处理流式响应
            new Thread(() -> {
                try {
                    AI_DK.toDKStream(msg, emitter);
                } catch (Exception e) {
                    try {
                        emitter.send(SseEmitter.event()
                                .name("error")
                                .data("处理错误: " + e.getMessage()));
                    } catch (IOException ex) {
                        // 忽略发送错误时的异常
                    }
                    emitter.complete();
                }
            }).start();

        } catch (Exception e) {
            emitter.completeWithError(e);
        }

        // 添加完成和超时处理
        emitter.onCompletion(() -> System.out.println("SSE连接完成"));
        emitter.onTimeout(() -> {
            System.out.println("SSE连接超时");
            emitter.complete();
        });
        emitter.onError((ex) -> {
            System.out.println("SSE连接错误: " + ex.getMessage());
            emitter.complete();
        });

        return emitter;
    }
}