package com.backend.SurakshaDental.model;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TreatmentPlan {

    @Size(max = 1000, message = "Quadrant 1 notes cannot exceed 1000 characters")
    private String quadrant1;   // Upper right

    @Size(max = 1000, message = "Quadrant 2 notes cannot exceed 1000 characters")
    private String quadrant2;   // Upper left

    @Size(max = 1000, message = "Quadrant 3 notes cannot exceed 1000 characters")
    private String quadrant3;   // Lower left

    @Size(max = 1000, message = "Quadrant 4 notes cannot exceed 1000 characters")
    private String quadrant4;   // Lower right

    @Size(max = 1000, message = "Treatment plan notes cannot exceed 1000 characters")
    private String notes;
}
