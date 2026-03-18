package com.example.deepai.ai_Dk;

import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Scanner;

import static com.example.deepai.ai_Dk.AI_Tr.SYSTEM_PROMPT;

/**
 * DeepSeek模型接口调用
 */
public class AI_DK {

    // 模型地址
    public static String API_URL = "https://api.deepseek.com/v1/chat/completions";
    public static String API_KEY = "sk-55615cb452b54e278ffa57750044dff3";

    private static Gson gson = new Gson();
    private static JsonParser jsonParser = new JsonParser();

    private static DK_Req dkReq;

    static {
        dkReq = new DK_Req();
        dkReq.model = "deepseek-chat";
        dkReq.stream = false;
        dkReq.messages = new ArrayList<>();
    }

    // 修改原有的非流式方法，添加系统提示词
    public static String toDK(String input){
        try {
            URL url = new URL(API_URL);
            HttpURLConnection con = (HttpURLConnection) url.openConnection();
            con.setRequestMethod("POST");
            con.setRequestProperty("Authorization", "Bearer " + API_KEY);
            con.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
            con.setDoOutput(true);

            // 使用 DK_Req 类来构建请求
            DK_Req request = new DK_Req();
            request.model = "deepseek-chat";
            request.stream = false;
            request.messages = new ArrayList<>();

            // 添加系统消息
            DK_Req.Message systemMsg = new DK_Req.Message();
            systemMsg.role = "system";
            systemMsg.content = AI_Tr.getSystemPrompt();
            request.messages.add(systemMsg);

            // 添加用户消息
            DK_Req.Message userMsg = new DK_Req.Message();
            userMsg.role = "user";
            userMsg.content = input;
            request.messages.add(userMsg);

            // 转换为JSON
            String json = gson.toJson(request);

            OutputStream os = con.getOutputStream();
            os.write(json.getBytes("UTF-8"));
            os.flush();

            int responseCode = con.getResponseCode();
            if(responseCode == 200) {
                BufferedReader br = new BufferedReader(new InputStreamReader(con.getInputStream(), "UTF-8"));
                StringBuilder result = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) {
                    result.append(line);
                }
                br.close();

                JsonElement jsonElement = jsonParser.parse(result.toString());
                JsonObject jsonResponse = jsonElement.getAsJsonObject();
                JsonObject choices = jsonResponse.getAsJsonArray("choices").get(0).getAsJsonObject();
                JsonObject message = choices.getAsJsonObject("message");
                String content = message.get("content").getAsString();

                return content;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return "抱歉，服务暂时不可用";
    }

    public static void trainAI(String trainingData) {
        System.out.println("开始AI训练...");
        toDKStream(trainingData, null);
        System.out.println("\nAI训练完成");
    }

    // 新增流式传输方法
    public static void toDKStream(String input, SseEmitter emitter) {
        HttpURLConnection con = null;
        try {
            URL url = new URL(API_URL);
            con = (HttpURLConnection) url.openConnection();
            con.setRequestMethod("POST");
            con.setRequestProperty("Authorization", "Bearer " + API_KEY);
            con.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
            con.setDoOutput(true);

            // 创建请求
            DK_Req streamReq = new DK_Req();
            streamReq.model = "deepseek-chat";
            streamReq.stream = true;
            streamReq.messages = new ArrayList<>();

            // 添加系统消息
            DK_Req.Message systemMsg = new DK_Req.Message();
            systemMsg.role = "system";
            systemMsg.content = AI_Tr.getSystemPrompt();
            streamReq.messages.add(systemMsg);

            // 添加用户消息
            DK_Req.Message userMsg = new DK_Req.Message();
            userMsg.role = "user";
            userMsg.content = input;
            streamReq.messages.add(userMsg);

            String json = gson.toJson(streamReq);

            // 发送请求
            OutputStream os = con.getOutputStream();
            os.write(json.getBytes("UTF-8"));
            os.flush();

            int responseCode = con.getResponseCode();

            if (responseCode == 200) {
                BufferedReader br = new BufferedReader(new InputStreamReader(con.getInputStream(), "UTF-8"));
                String line;
                StringBuilder fullContent = new StringBuilder();

                while ((line = br.readLine()) != null) {
                    if (line.startsWith("data: ")) {
                        String data = line.substring(6);

                        if (data.equals("[DONE]")) {
                            // 关键修复：只有在 emitter 不为 null 时才发送
                            if (emitter != null) {
                                emitter.send(SseEmitter.event()
                                        .name("complete")
                                        .data(""));
                            }
                            break;
                        }

                        try {
                            JsonElement jsonElement = jsonParser.parse(data);
                            JsonObject jsonResponse = jsonElement.getAsJsonObject();

                            if (jsonResponse.has("choices") && jsonResponse.getAsJsonArray("choices").size() > 0) {
                                JsonObject choice = jsonResponse.getAsJsonArray("choices").get(0).getAsJsonObject();

                                if (choice.has("delta")) {
                                    JsonObject delta = choice.getAsJsonObject("delta");
                                    if (delta.has("content") && !delta.get("content").isJsonNull()) {
                                        String content = delta.get("content").getAsString();

                                        // 关键修复：只有在 emitter 不为 null 时才发送
                                        if (emitter != null) {
                                            emitter.send(SseEmitter.event()
                                                    .name("message")
                                                    .data(content));
                                        } else {
                                            // 如果 emitter 为 null（启动时训练），只输出到控制台
                                            System.out.print(content);
                                        }

                                        fullContent.append(content);
                                    }
                                }
                            }
                        } catch (Exception e) {
                            // 解析错误，继续处理下一行
                            continue;
                        }
                    }
                }
                br.close();

                // 关键修复：只有在 emitter 不为 null 时才发送完成信号
                if (emitter != null) {
                    emitter.send(SseEmitter.event()
                            .name("fullMessage")
                            .data(fullContent.toString()));
                    emitter.complete();
                } else {
                    // 启动时训练，输出完整内容到控制台
                    System.out.println("\n训练完成，总内容长度: " + fullContent.length());
                }

            } else {
                // 错误处理
                BufferedReader errorReader = new BufferedReader(new InputStreamReader(con.getErrorStream(), "UTF-8"));
                String errorLine;
                StringBuilder errorResponse = new StringBuilder();
                while ((errorLine = errorReader.readLine()) != null) {
                    errorResponse.append(errorLine);
                }
                errorReader.close();

                // 关键修复：只有在 emitter 不为 null 时才发送错误
                if (emitter != null) {
                    emitter.send(SseEmitter.event()
                            .name("error")
                            .data("API错误: " + responseCode + " - " + errorResponse.toString()));
                    emitter.complete();
                } else {
                    System.err.println("API错误: " + responseCode + " - " + errorResponse.toString());
                }
            }

        } catch (Exception e) {
            // 关键修复：只有在 emitter 不为 null 时才发送错误
            if (emitter != null) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("error")
                            .data("请求异常: " + e.getMessage()));
                    emitter.complete();
                } catch (Exception ex) {
                    // 忽略发送错误时的异常
                }
            } else {
                System.err.println("请求异常: " + e.getMessage());
                e.printStackTrace();
            }
        } finally {
            if (con != null) {
                con.disconnect();
            }
        }
    }
    // JSON转义工具方法
    private static String escapeJson(String text) {
        return text.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    // 验证AI设置
    public static void validateAISettings() {
        System.out.println("=== AI接口验证 ===");
        AI_Tr.validateAISettings();

        // 测试医疗问题
        String medicalResponse = toDK("感冒了怎么办？");
        System.out.println("医疗问题测试回复: " + medicalResponse);

        // 测试非医疗问题
        String nonMedicalResponse = toDK("怎么编程？");
        System.out.println("非医疗问题测试回复: " + nonMedicalResponse);
    }
}