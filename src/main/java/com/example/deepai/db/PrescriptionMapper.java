package com.example.deepai.db;

import com.example.deepai.db.bean.Prescription;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface PrescriptionMapper {

    @Select("SELECT * FROM prescription ORDER BY creationTime DESC")
    List<Prescription> findAll();

    @Select("SELECT * FROM prescription ORDER BY creationTime DESC LIMIT #{start}, #{size}")
    List<Prescription> findByPage(@Param("start") int start, @Param("size") int size);

    @Select("SELECT COUNT(*) FROM prescription")
    int count();

    @Select("SELECT * FROM prescription WHERE prescriptionId = #{prescriptionId}")
    Prescription findById(Integer prescriptionId);

    @Select("SELECT * FROM prescription WHERE prescriptionId = #{consultationId} ORDER BY creationTime DESC")
    List<Prescription> findByConsultationId(Integer consultationId);

    @Select("SELECT * FROM prescription WHERE name LIKE CONCAT('%', #{keyword}, '%') OR prescriptionId LIKE CONCAT('%', #{keyword}, '%') OR consultationId LIKE CONCAT('%', #{keyword}, '%') ORDER BY creationTime DESC LIMIT #{start}, #{size}")
    List<Prescription> searchByKeyword(@Param("keyword") String keyword, @Param("start") int start, @Param("size") int size);

    @Select("SELECT COUNT(*) FROM prescription WHERE name LIKE CONCAT('%', #{keyword}, '%') OR prescriptionId LIKE CONCAT('%', #{keyword}, '%') OR consultationId LIKE CONCAT('%', #{keyword}, '%')")
    int countByKeyword(String keyword);

    @Insert("INSERT INTO prescription (consultationId, name, medicineId, dosage, daySupply, notes, creationTime) VALUES (#{consultationId}, #{name}, #{medicineId}, #{dosage}, #{daySupply}, #{notes}, #{creationTime})")
    @Options(useGeneratedKeys = true, keyProperty = "prescriptionId")
    int insert(Prescription prescription);

    @Update("UPDATE prescription SET consultationId=#{consultationId}, name=#{name}, medicineId=#{medicineId}, dosage=#{dosage}, daySupply=#{daySupply}, notes=#{notes} WHERE prescriptionId=#{prescriptionId}")
    int update(Prescription prescription);

    @Delete("DELETE FROM prescription WHERE prescriptionId = #{prescriptionId}")
    int delete(Integer prescriptionId);
}