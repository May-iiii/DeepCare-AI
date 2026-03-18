package com.example.deepai.db;


import com.example.deepai.db.bean.Consultation;
import org.apache.ibatis.annotations.*;

import java.util.List;

/**
 * 问诊记录表桥接口
 */
@Mapper
public interface ConsultationMapper {

    // 查询所有问诊记录
    @Select("SELECT " +
            "consultation_id, user_id, name, " +
            "symptom_description, ai_diagnosis, doctor_opinion, " +
            "status, creation_time " +
            "FROM consultation ORDER BY creation_time DESC")
    List<Consultation> findAllConsultations();

    // 根据姓名搜索问诊记录
    @Select("SELECT consultation_id, user_id, name, symptom_description, " +
            "ai_diagnosis, doctor_opinion, status, creation_time " +
            "FROM consultation WHERE name LIKE CONCAT('%', #{name}, '%') " +
            "ORDER BY creation_time DESC")
    List<Consultation> findConsultationsByName(String name);

    // 根据ID查询单条记录
    @Select("SELECT * FROM consultation WHERE consultation_id = #{id}")
    Consultation findConsultationById(Integer id);

    // 添加问诊记录
    @Insert("INSERT INTO consultation (user_id, name, symptom_description, ai_diagnosis, doctor_opinion, status, creation_time) " +
            "VALUES (#{user_id}, #{name}, #{symptom_description}, #{ai_diagnosis}, #{doctor_opinion}, #{status}, NOW())")
    @Options(useGeneratedKeys = true, keyProperty = "consultation_id")
    int insertConsultation(Consultation consultation);

    //通过问诊单id删除问诊记录
    @Delete("DELETE FROM consultation WHERE consultation_id = #{id}")
    int deleteConsultation(Integer id);

    //编辑问诊记录
    @Select("SELECT * FROM consultation WHERE consultation_id = #{id}")
    Consultation selectConsultationById(Integer id);

    @Update("UPDATE consultation SET name = #{name}, symptom_description = #{symptom_description}, " +
            "ai_diagnosis = #{ai_diagnosis}, doctor_opinion = #{doctor_opinion}, status = #{status} " +
            "WHERE consultation_id = #{consultation_id}")
    int updateConsultation(Consultation consultation);

}
