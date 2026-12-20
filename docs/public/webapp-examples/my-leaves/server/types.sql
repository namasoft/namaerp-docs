select code, name1, name2 from VacationType where commitedBefore = 1 and isnull(preventUsage, 0) = 0 order by code
